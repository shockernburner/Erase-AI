# v2 ECS Fargate cluster, the app service, its public load balancer and the
# web application firewall for eraseai-prod (checklist items 3 and 5).
#
#   https://api.aws.eraseai.ai  ->  ALB (+WAF)  ->  Fargate tasks :8080
#   https://eraseai.ai (+ www)  ->  same ALB, once var.live is true
#
# Paused (var.paused): 0 tasks, and the load balancer, WAF and API DNS record
# are removed (they cost money while idle); the same code re-creates them.
#
# var.live (LIVE in infra/v2/settings.env) is the switch from Replit:
#   false  eraseai.ai points at Replit; the app runs WITHOUT PUBLIC_BASE_URL,
#          so it never touches the Stripe webhooks (stripe-replit-sync deletes
#          managed webhooks whose address differs from its own).
#   true   eraseai.ai points at the load balancer; PUBLIC_BASE_URL is the
#          real site, which the pipeline only allows once the database shows
#          the Stripe webhook already at https://eraseai.ai/api/stripe/webhook.


terraform {
  required_version = ">= 1.10"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 6.0" }
  }
  backend "s3" {
    # bucket: passed with -backend-config (eraseai-tfstate-<account>)
    key          = "app.tfstate"
    region       = "ap-southeast-1"
    use_lockfile = true
    encrypt      = true
  }
}

provider "aws" {
  region              = "ap-southeast-1"
  allowed_account_ids = [var.account_id]
  default_tags { tags = { Project = "eraseai", ManagedBy = "terraform", Stack = "v2-app" } }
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

data "terraform_remote_state" "stack" {
  for_each = toset(["network", "edge", "ecr"])
  backend  = "s3"
  config = {
    bucket = var.state_bucket
    key    = "${each.key}.tfstate"
    region = "ap-southeast-1"
  }
}

locals {
  net  = data.terraform_remote_state.stack["network"].outputs
  edge = data.terraform_remote_state.stack["edge"].outputs
  ecr  = data.terraform_remote_state.stack["ecr"].outputs

  api_host    = "api.${local.edge.domain}"
  prod_domain = local.edge.prod_domain
  prod_url    = "https://${local.edge.prod_domain}"
}

variable "live" {
  description = "Serve eraseai.ai from AWS (the switch from Replit)"
  type        = bool
  default     = false
}

# Replit's address for eraseai.ai: where the domain points until live.
variable "replit_ip" {
  type    = string
  default = "34.111.179.208"
}

# Names inside the eraseai/live-settings JSON secret (the pipeline reads the
# names, never prints values). Each becomes an environment variable.
variable "live_setting_keys" {
  type    = list(string)
  default = []
  validation {
    condition     = alltrue([for k in var.live_setting_keys : can(regex("^[A-Z][A-Z0-9_]*$", k))])
    error_message = "live-settings names must be UPPER_CASE letters, digits and _."
  }
}

# Image tag (git commit SHA) to run: deploy state written by the pipeline
# (aws-v2.yml puts the tag it built) before every apply of this stack.
data "aws_ssm_parameter" "image_tag" {
  name = "/eraseai/app/image-tag"
}

locals {
  image_tag = nonsensitive(data.aws_ssm_parameter.image_tag.value)
  running   = !var.paused
  # Never point eraseai.ai at a load balancer that is not there.
  serve_prod = var.live && local.running
}

variable "desired_count" {
  description = "Minimum running tasks"
  type        = number
  default     = 1
}

variable "max_count" {
  type    = number
  default = 2
}

# Secrets Manager entries (eraseai/<NAME>) passed to the container. Only
# names whose secret has a value may be listed, or tasks fail to start.
variable "secret_names" {
  type    = list(string)
  default = ["DATABASE_URL", "SESSION_SECRET", "ADMIN_BOOTSTRAP_PASSWORD"]
}

data "aws_caller_identity" "me" {}

# ECS needs the full ARN for Secrets Manager; a bare name means SSM.
data "aws_secretsmanager_secret" "app" {
  for_each = toset(var.secret_names)
  name     = "eraseai/${each.key}"
}

data "aws_secretsmanager_secret" "live_settings" {
  name = "eraseai/live-settings"
}

locals {
  # Set by the platform, never copied from Replit.
  reserved_names = ["DATABASE_URL", "PORT", "NODE_ENV", "WEB_DIST_DIR", "PUBLIC_BASE_URL", "WEB_BASE_URL", "PUBLIC_WEB_BASE_URL", "REPLIT_DOMAINS"]
  live_keys = [
    for k in var.live_setting_keys : k
    if !contains(local.reserved_names, k) && !startswith(k, "REPL")
  ]
  # A Replit value (e.g. SESSION_SECRET) replaces the generated one.
  generated_keys = [for n in var.secret_names : n if !contains(local.live_keys, n)]
  container_secrets = concat(
    [for n in local.generated_keys : { name = n, valueFrom = data.aws_secretsmanager_secret.app[n].arn }],
    [for k in local.live_keys : { name = k, valueFrom = "${data.aws_secretsmanager_secret.live_settings.arn}:${k}::" }],
  )
}

# --- Cluster and logs --------------------------------------------------------

resource "aws_ecs_cluster" "main" {
  name = "eraseai"
  setting {
    name  = "containerInsights"
    value = "enabled"
  }
}

resource "aws_cloudwatch_log_group" "app" {
  name              = "/eraseai/app"
  retention_in_days = 90
}

# --- IAM ---------------------------------------------------------------------

data "aws_iam_policy_document" "ecs_tasks" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["ecs-tasks.amazonaws.com"]
    }
    condition {
      test     = "StringEquals"
      variable = "aws:SourceAccount"
      values   = [data.aws_caller_identity.me.account_id]
    }
  }
}

# Used by ECS itself: pull the image, write logs, read the secrets.
resource "aws_iam_role" "execution" {
  name               = "eraseai-ecs-execution"
  assume_role_policy = data.aws_iam_policy_document.ecs_tasks.json
}

resource "aws_iam_role_policy_attachment" "execution" {
  role       = aws_iam_role.execution.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
}

resource "aws_iam_role_policy" "execution_secrets" {
  name = "read-app-secrets"
  role = aws_iam_role.execution.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = "secretsmanager:GetSecretValue"
      Resource = "arn:aws:secretsmanager:ap-southeast-1:${data.aws_caller_identity.me.account_id}:secret:eraseai/*"
    }]
  })
}

# Used by the app code. It calls no AWS APIs today, so no permissions.
resource "aws_iam_role" "task" {
  name               = "eraseai-ecs-task"
  assume_role_policy = data.aws_iam_policy_document.ecs_tasks.json
}

# --- Web application firewall (only while running) --------------------------

resource "aws_wafv2_web_acl" "main" {
  count       = local.running ? 1 : 0
  name        = "eraseai"
  description = "EraseAI load balancer"
  scope       = "REGIONAL"

  default_action {
    allow {}
  }

  # Per-IP limit: 2,000 requests per 5 minutes.
  rule {
    name     = "rate-limit"
    priority = 0
    action {
      block {}
    }
    statement {
      rate_based_statement {
        limit              = 2000
        aggregate_key_type = "IP"
      }
    }
    visibility_config {
      sampled_requests_enabled   = true
      cloudwatch_metrics_enabled = true
      metric_name                = "eraseai-rate-limit"
    }
  }

  rule {
    name     = "aws-ip-reputation"
    priority = 10
    override_action {
      none {}
    }
    statement {
      managed_rule_group_statement {
        vendor_name = "AWS"
        name        = "AWSManagedRulesAmazonIpReputationList"
      }
    }
    visibility_config {
      sampled_requests_enabled   = true
      cloudwatch_metrics_enabled = true
      metric_name                = "eraseai-ip-reputation"
    }
  }

  rule {
    name     = "aws-common"
    priority = 20
    override_action {
      none {}
    }
    statement {
      managed_rule_group_statement {
        vendor_name = "AWS"
        name        = "AWSManagedRulesCommonRuleSet"
        # Dataset uploads (CSV/JSON up to 10 MB) exceed the 8 KB body rule.
        rule_action_override {
          name = "SizeRestrictions_BODY"
          action_to_use {
            count {}
          }
        }
      }
    }
    visibility_config {
      sampled_requests_enabled   = true
      cloudwatch_metrics_enabled = true
      metric_name                = "eraseai-common"
    }
  }

  rule {
    name     = "aws-known-bad-inputs"
    priority = 30
    override_action {
      none {}
    }
    statement {
      managed_rule_group_statement {
        vendor_name = "AWS"
        name        = "AWSManagedRulesKnownBadInputsRuleSet"
      }
    }
    visibility_config {
      sampled_requests_enabled   = true
      cloudwatch_metrics_enabled = true
      metric_name                = "eraseai-known-bad-inputs"
    }
  }

  rule {
    name     = "aws-sqli"
    priority = 40
    override_action {
      none {}
    }
    statement {
      managed_rule_group_statement {
        vendor_name = "AWS"
        name        = "AWSManagedRulesSQLiRuleSet"
      }
    }
    visibility_config {
      sampled_requests_enabled   = true
      cloudwatch_metrics_enabled = true
      metric_name                = "eraseai-sqli"
    }
  }

  visibility_config {
    sampled_requests_enabled   = true
    cloudwatch_metrics_enabled = true
    metric_name                = "eraseai"
  }
}

# WAF log group names must start with "aws-waf-logs-". Kept while paused.
resource "aws_cloudwatch_log_group" "waf" {
  name              = "aws-waf-logs-eraseai"
  retention_in_days = 90
}

resource "aws_wafv2_web_acl_logging_configuration" "main" {
  count                   = local.running ? 1 : 0
  resource_arn            = aws_wafv2_web_acl.main[0].arn
  log_destination_configs = [aws_cloudwatch_log_group.waf.arn]
  redacted_fields {
    single_header { name = "authorization" }
  }
  redacted_fields {
    single_header { name = "cookie" }
  }
}

# --- Load balancer (only while running) --------------------------------------

# Access logs (90 days). ALB log delivery requires SSE-S3 and, in
# ap-southeast-1, the regional ELB account 114774131450 as writer.
resource "aws_s3_bucket" "alb_logs" {
  bucket = "eraseai-alb-logs-${data.aws_caller_identity.me.account_id}"
}

resource "aws_s3_bucket_public_access_block" "alb_logs" {
  bucket                  = aws_s3_bucket.alb_logs.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_server_side_encryption_configuration" "alb_logs" {
  bucket = aws_s3_bucket.alb_logs.id
  rule {
    apply_server_side_encryption_by_default { sse_algorithm = "AES256" }
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "alb_logs" {
  bucket = aws_s3_bucket.alb_logs.id
  rule {
    id     = "expire"
    status = "Enabled"
    filter {}
    expiration { days = 90 }
  }
}

resource "aws_s3_bucket_policy" "alb_logs" {
  bucket = aws_s3_bucket.alb_logs.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid       = "ELBLogDelivery"
        Effect    = "Allow"
        Principal = { AWS = "arn:aws:iam::114774131450:root" }
        Action    = "s3:PutObject"
        Resource  = "${aws_s3_bucket.alb_logs.arn}/alb/AWSLogs/${data.aws_caller_identity.me.account_id}/*"
      },
      {
        Sid       = "TLSOnly"
        Effect    = "Deny"
        Principal = "*"
        Action    = "s3:*"
        Resource  = [aws_s3_bucket.alb_logs.arn, "${aws_s3_bucket.alb_logs.arn}/*"]
        Condition = { Bool = { "aws:SecureTransport" = "false" } }
      },
    ]
  })
}

resource "aws_lb" "main" {
  count                      = local.running ? 1 : 0
  name                       = "eraseai"
  load_balancer_type         = "application"
  internal                   = false
  subnets                    = local.net.public_subnet_ids
  security_groups            = [local.net.alb_security_group_id]
  drop_invalid_header_fields = true
  idle_timeout               = 120   # 10 MB dataset uploads
  enable_deletion_protection = false # removed on pause
  access_logs {
    bucket  = aws_s3_bucket.alb_logs.id
    prefix  = "alb"
    enabled = true
  }
  depends_on = [aws_s3_bucket_policy.alb_logs]
}

resource "aws_lb_target_group" "app" {
  count                = local.running ? 1 : 0
  name                 = "eraseai-app"
  port                 = 8080
  protocol             = "HTTP"
  target_type          = "ip"
  vpc_id               = local.net.vpc_id
  deregistration_delay = 30
  health_check {
    path                = "/api/healthz"
    matcher             = "200"
    interval            = 15
    timeout             = 5
    healthy_threshold   = 2
    unhealthy_threshold = 3
  }
}

resource "aws_lb_listener" "http" {
  count             = local.running ? 1 : 0
  load_balancer_arn = aws_lb.main[0].arn
  port              = 80
  protocol          = "HTTP"
  default_action {
    type = "redirect"
    redirect {
      port        = "443"
      protocol    = "HTTPS"
      status_code = "HTTP_301"
    }
  }
}

resource "aws_lb_listener" "https" {
  count             = local.running ? 1 : 0
  load_balancer_arn = aws_lb.main[0].arn
  port              = 443
  protocol          = "HTTPS"
  ssl_policy        = "ELBSecurityPolicy-TLS13-1-2-Res-2021-06"
  certificate_arn   = local.edge.certificate_arn
  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.app[0].arn
  }
}

# eraseai.ai and www certificate, added once ACM has issued it (the
# nameservers must point at Route 53 first).
resource "aws_lb_listener_certificate" "prod" {
  count           = local.running && try(local.edge.prod_certificate_status, "") == "ISSUED" ? 1 : 0
  listener_arn    = aws_lb_listener.https[0].arn
  certificate_arn = local.edge.prod_certificate_arn
}

# The website record. One resource, so the switch is one atomic Route 53
# change (no moment without an answer). Rollback: LIVE=false.
resource "aws_route53_record" "site" {
  zone_id = local.edge.prod_zone_id
  name    = local.prod_domain
  type    = "A"
  ttl     = local.serve_prod ? null : 300
  records = local.serve_prod ? null : [var.replit_ip]
  dynamic "alias" {
    for_each = local.serve_prod ? [1] : []
    content {
      name                   = aws_lb.main[0].dns_name
      zone_id                = aws_lb.main[0].zone_id
      evaluate_target_health = false
    }
  }
}

resource "aws_wafv2_web_acl_association" "alb" {
  count        = local.running ? 1 : 0
  resource_arn = aws_lb.main[0].arn
  web_acl_arn  = aws_wafv2_web_acl.main[0].arn
}

resource "aws_route53_record" "api" {
  count   = local.running ? 1 : 0
  zone_id = local.edge.zone_id
  name    = local.api_host
  type    = "A"
  alias {
    name                   = aws_lb.main[0].dns_name
    zone_id                = aws_lb.main[0].zone_id
    evaluate_target_health = true
  }
}

# --- Task and service --------------------------------------------------------

resource "aws_ecs_task_definition" "app" {
  family                   = "eraseai-app"
  requires_compatibilities = ["FARGATE"]
  network_mode             = "awsvpc"
  cpu                      = "512"
  memory                   = "1024"
  execution_role_arn       = aws_iam_role.execution.arn
  task_role_arn            = aws_iam_role.task.arn
  runtime_platform {
    operating_system_family = "LINUX"
    cpu_architecture        = "X86_64"
  }

  container_definitions = jsonencode([{
    name                   = "app"
    image                  = "${local.ecr.repository_url}:${local.image_tag}"
    essential              = true
    readonlyRootFilesystem = false
    portMappings           = [{ containerPort = 8080, protocol = "tcp" }]
    environment = concat([
      { name = "NODE_ENV", value = "production" },
      { name = "PORT", value = "8080" },
      # Links in e-mails always go to the real site.
      { name = "WEB_BASE_URL", value = local.prod_url },
      ], var.live ? [
      { name = "PUBLIC_BASE_URL", value = local.prod_url },
    ] : [])
    secrets = local.container_secrets
    logConfiguration = {
      logDriver = "awslogs"
      options = {
        awslogs-group         = aws_cloudwatch_log_group.app.name
        awslogs-region        = "ap-southeast-1"
        awslogs-stream-prefix = "app"
      }
    }
  }])
}

resource "aws_ecs_service" "app" {
  name                              = "eraseai-app"
  cluster                           = aws_ecs_cluster.main.id
  task_definition                   = aws_ecs_task_definition.app.arn
  desired_count                     = var.desired_count
  launch_type                       = "FARGATE"
  health_check_grace_period_seconds = local.running ? 90 : null
  propagate_tags                    = "SERVICE"

  network_configuration {
    subnets          = local.net.app_subnet_ids
    security_groups  = [local.net.app_security_group_id]
    assign_public_ip = try(local.net.app_public_ip, false)
  }

  dynamic "load_balancer" {
    for_each = local.running ? [1] : []
    content {
      target_group_arn = aws_lb_target_group.app[0].arn
      container_name   = "app"
      container_port   = 8080
    }
  }

  deployment_circuit_breaker {
    enable   = true
    rollback = true
  }

  depends_on = [aws_lb_listener.https]
  # Autoscaling moves the count between min and max.
  lifecycle { ignore_changes = [desired_count] }
}

resource "aws_appautoscaling_target" "app" {
  service_namespace  = "ecs"
  resource_id        = "service/${aws_ecs_cluster.main.name}/${aws_ecs_service.app.name}"
  scalable_dimension = "ecs:service:DesiredCount"
  min_capacity       = var.paused ? 0 : var.desired_count
  max_capacity       = var.paused ? 0 : var.max_count
}

resource "aws_appautoscaling_policy" "cpu" {
  name               = "eraseai-cpu"
  service_namespace  = aws_appautoscaling_target.app.service_namespace
  resource_id        = aws_appautoscaling_target.app.resource_id
  scalable_dimension = aws_appautoscaling_target.app.scalable_dimension
  policy_type        = "TargetTrackingScaling"
  target_tracking_scaling_policy_configuration {
    target_value       = 60
    scale_in_cooldown  = 300
    scale_out_cooldown = 60
    predefined_metric_specification {
      predefined_metric_type = "ECSServiceAverageCPUUtilization"
    }
  }
}

# --- Outputs -----------------------------------------------------------------

output "api_url" { value = "https://${local.api_host}" }
output "live" { value = local.serve_prod }
output "site_target" { value = local.serve_prod ? "aws-load-balancer" : "replit ${var.replit_ip}" }
output "image_tag" { value = local.image_tag }
output "alb_dns_name" { value = try(aws_lb.main[0].dns_name, "") }
output "alb_arn_suffix" { value = try(aws_lb.main[0].arn_suffix, "") }
output "target_group_arn_suffix" { value = try(aws_lb_target_group.app[0].arn_suffix, "") }
output "waf_acl_name" { value = "eraseai" }
output "cluster_name" { value = aws_ecs_cluster.main.name }
output "service_name" { value = aws_ecs_service.app.name }
output "log_group" { value = aws_cloudwatch_log_group.app.name }
