# Gives the owner (founder@eraseai.ai) administrator access to eraseai-prod
# through the AWS access portal. Does nothing until IAM Identity Center is
# enabled in this region (a one-click console step only the owner can do).

terraform {
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 6.0" }
  }
}

variable "account_id" { type = string }

data "aws_ssoadmin_instances" "this" {}

locals {
  found        = length(data.aws_ssoadmin_instances.this.arns) > 0
  instance_arn = local.found ? tolist(data.aws_ssoadmin_instances.this.arns)[0] : ""
  store_id     = local.found ? tolist(data.aws_ssoadmin_instances.this.identity_store_ids)[0] : ""
}

variable "owner_email" { type = string }

locals {
  enabled = local.found
}

# The owner's sign-in. First sign-in: open the portal, enter the e-mail and
# choose "Forgot password" to receive a link (then set up MFA). The owner
# must not create this user by hand in the console (the name would clash).
resource "aws_identitystore_user" "owner" {
  count             = local.enabled ? 1 : 0
  identity_store_id = local.store_id
  user_name         = var.owner_email
  display_name      = "EraseAI owner"
  name {
    given_name  = "EraseAI"
    family_name = "Owner"
  }
  emails {
    value   = var.owner_email
    primary = true
  }
  lifecycle { ignore_changes = [name, display_name] }
}

resource "aws_ssoadmin_permission_set" "admin" {
  count            = local.enabled ? 1 : 0
  name             = "EraseAIProdAdmin"
  description      = "Administrator access to eraseai-prod (console)"
  instance_arn     = local.instance_arn
  session_duration = "PT4H"
}

resource "aws_ssoadmin_managed_policy_attachment" "admin" {
  count              = local.enabled ? 1 : 0
  instance_arn       = local.instance_arn
  permission_set_arn = aws_ssoadmin_permission_set.admin[0].arn
  managed_policy_arn = "arn:aws:iam::aws:policy/AdministratorAccess"
}

resource "aws_ssoadmin_account_assignment" "admin" {
  count              = local.enabled ? 1 : 0
  instance_arn       = local.instance_arn
  permission_set_arn = aws_ssoadmin_permission_set.admin[0].arn
  principal_type     = "USER"
  principal_id       = aws_identitystore_user.owner[0].user_id
  target_type        = "AWS_ACCOUNT"
  target_id          = var.account_id
  depends_on         = [aws_ssoadmin_managed_policy_attachment.admin]
}

output "portal_url" { value = local.found ? "https://${local.store_id}.awsapps.com/start" : "" }
output "assigned" { value = local.enabled }
