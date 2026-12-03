# Gives the AWSControlTowerAdmins group (Control Tower puts the management
# account's owner, founder@eraseai.ai, in it) administrator access to
# eraseai-prod through the AWS access portal. Does nothing in a region
# without IAM Identity Center.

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

data "aws_identitystore_groups" "all" {
  count             = local.found ? 1 : 0
  identity_store_id = local.store_id
}

locals {
  group_ids = local.found ? [for g in data.aws_identitystore_groups.all[0].groups : g.group_id if g.display_name == "AWSControlTowerAdmins"] : []
  enabled   = length(local.group_ids) == 1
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
  principal_type     = "GROUP"
  principal_id       = local.group_ids[0]
  target_type        = "AWS_ACCOUNT"
  target_id          = var.account_id
  depends_on         = [aws_ssoadmin_managed_policy_attachment.admin]
}

output "portal_url" { value = local.found ? "https://${local.store_id}.awsapps.com/start" : "" }
output "assigned" { value = local.enabled }
