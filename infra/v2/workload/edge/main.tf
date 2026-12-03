# v2 DNS (Route 53) and TLS certificate (ACM) for eraseai-prod (checklist
# item 3). The web application firewall lives in the app stack, so pausing
# can remove it together with the load balancer.
#
# aws.eraseai.ai is a delegated subdomain: GoDaddy keeps eraseai.ai and
# holds 4 NS records for "aws" pointing at this zone.

terraform {
  required_version = ">= 1.10"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 6.0" }
  }
  backend "s3" {
    # bucket: passed with -backend-config (eraseai-tfstate-<account>)
    key          = "edge.tfstate"
    region       = "ap-southeast-1"
    use_lockfile = true
    encrypt      = true
  }
}

provider "aws" {
  region              = "ap-southeast-1"
  allowed_account_ids = [var.account_id]
  default_tags { tags = { Project = "eraseai", ManagedBy = "terraform", Stack = "v2-edge" } }
}

# Common v2 inputs (set by .github/workflows/aws-v2.yml).
variable "account_id" {
  description = "eraseai-prod account ID in the v2 organization"
  type        = string
}

variable "state_bucket" {
  description = "Terraform state bucket in eraseai-prod"
  type        = string
}

variable "paused" {
  description = "Paused: nothing runs and paid idle resources are removed"
  type        = bool
  default     = true
}

variable "domain" {
  type    = string
  default = "aws.eraseai.ai"
}

# Wait until ACM has issued the certificate. Needs the 4 NS records for
# "aws" at GoDaddy to point at this zone; the pipeline sets this to true
# once public DNS shows the delegation.
variable "wait_for_certificate" {
  type    = bool
  default = false
}

# --- DNS -------------------------------------------------------------------

resource "aws_route53_zone" "main" {
  name    = var.domain
  comment = "EraseAI on AWS (delegated from GoDaddy)"
}

# Only Amazon may issue certificates for this zone.
resource "aws_route53_record" "caa" {
  zone_id = aws_route53_zone.main.zone_id
  name    = var.domain
  type    = "CAA"
  ttl     = 3600
  records = ["0 issue \"amazon.com\"", "0 issuewild \"amazon.com\""]
}

# --- Certificate -----------------------------------------------------------

resource "aws_acm_certificate" "main" {
  domain_name               = var.domain
  subject_alternative_names = ["*.${var.domain}"]
  validation_method         = "DNS"
  lifecycle { create_before_destroy = true }
}

# ACM gives the apex and the wildcard the same validation record, so one
# record (from the apex entry) validates both names.
locals {
  cert_dvo = one([for o in aws_acm_certificate.main.domain_validation_options : o if o.domain_name == var.domain])
}

resource "aws_route53_record" "cert_validation" {
  zone_id         = aws_route53_zone.main.zone_id
  name            = local.cert_dvo.resource_record_name
  type            = local.cert_dvo.resource_record_type
  ttl             = 300
  records         = [local.cert_dvo.resource_record_value]
  allow_overwrite = true
}

resource "aws_acm_certificate_validation" "main" {
  count                   = var.wait_for_certificate ? 1 : 0
  certificate_arn         = aws_acm_certificate.main.arn
  validation_record_fqdns = [aws_route53_record.cert_validation.fqdn]
  timeouts { create = "45m" }
}

# --- Outputs ---------------------------------------------------------------

output "zone_id" { value = aws_route53_zone.main.zone_id }
output "domain" { value = var.domain }
output "name_servers" { value = aws_route53_zone.main.name_servers }
output "certificate_arn" { value = aws_acm_certificate.main.arn }
output "certificate_status" { value = aws_acm_certificate.main.status }

# --- Production zone: eraseai.ai -------------------------------------------
#
# A copy of every GoDaddy record (infra/v2/dns/eraseai.ai.json), so the
# nameservers can move from GoDaddy to Route 53 days before the switch with
# nothing changing: the website keeps pointing at Replit (the app stack owns
# that one record and flips it when LIVE=true). Mail (Google Workspace),
# Resend and the Google/Replit verifications are copied as they are.

variable "prod_domain" {
  type    = string
  default = "eraseai.ai"
}

# Wait until ACM has issued the eraseai.ai certificate. Needs the domain's
# nameservers at GoDaddy to be the 4 Route 53 ones (prod_name_servers); the
# pipeline sets this once public DNS shows them.
variable "wait_for_prod_certificate" {
  type    = bool
  default = false
}

locals {
  prod_records = jsondecode(file("${path.module}/../../dns/eraseai.ai.json")).records
  # Route 53 takes a TXT value longer than 255 characters (DKIM keys) as
  # several quoted strings; "" in the value starts the next one.
  prod_record_map = {
    for r in local.prod_records : "${r.name == "" ? "@" : r.name}/${r.type}" => merge(r, {
      fqdn   = r.name == "" ? var.prod_domain : "${r.name}.${var.prod_domain}"
      values = [for v in r.values : r.type == "TXT" && length(v) > 255 ? join("\"\"", [for i in range(0, length(v), 255) : substr(v, i, 255)]) : v]
    })
  }
}

resource "aws_route53_zone" "prod" {
  name    = var.prod_domain
  comment = "EraseAI production domain (copy of the GoDaddy zone)"
  lifecycle { prevent_destroy = true }
}

resource "aws_route53_record" "prod" {
  for_each = local.prod_record_map
  zone_id  = aws_route53_zone.prod.zone_id
  name     = each.value.fqdn
  type     = each.value.type
  ttl      = each.value.ttl
  records  = each.value.values
}

# aws.eraseai.ai stays delegated to its own zone (as GoDaddy has it today).
resource "aws_route53_record" "prod_aws_delegation" {
  zone_id = aws_route53_zone.prod.zone_id
  name    = var.domain
  type    = "NS"
  ttl     = 3600
  records = aws_route53_zone.main.name_servers
}

# No CAA record on eraseai.ai: Replit renews its own certificate for the
# domain until the switch, and a CAA limited to Amazon would block that.

resource "aws_acm_certificate" "prod" {
  domain_name               = var.prod_domain
  subject_alternative_names = ["www.${var.prod_domain}"]
  validation_method         = "DNS"
  lifecycle { create_before_destroy = true }
}

resource "aws_route53_record" "prod_cert_validation" {
  for_each = {
    for o in aws_acm_certificate.prod.domain_validation_options : o.domain_name => o
  }
  zone_id         = aws_route53_zone.prod.zone_id
  name            = each.value.resource_record_name
  type            = each.value.resource_record_type
  ttl             = 300
  records         = [each.value.resource_record_value]
  allow_overwrite = true
}

resource "aws_acm_certificate_validation" "prod" {
  count                   = var.wait_for_prod_certificate ? 1 : 0
  certificate_arn         = aws_acm_certificate.prod.arn
  validation_record_fqdns = [for r in aws_route53_record.prod_cert_validation : r.fqdn]
  timeouts { create = "45m" }
}

output "prod_zone_id" { value = aws_route53_zone.prod.zone_id }
output "prod_domain" { value = var.prod_domain }
output "prod_name_servers" { value = aws_route53_zone.prod.name_servers }
output "prod_certificate_arn" { value = aws_acm_certificate.prod.arn }
# ISSUED once the nameservers point at Route 53 and ACM has checked.
output "prod_certificate_status" { value = aws_acm_certificate.prod.status }
