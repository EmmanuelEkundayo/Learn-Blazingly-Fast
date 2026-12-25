const terraform = {
  id: 'terraform', title: 'Terraform', color: 'violet',
  category: 'DevOps',
  description: 'Commands, resources, variables, loops, modules, state and safe changes',
  sections: [
    {
      title: 'Workflow',
      items: [
        { label: 'Everyday commands', language: 'bash', code: `terraform init               # download providers\nterraform fmt -recursive\nterraform validate\nterraform plan -out=plan.bin # look before you leap\nterraform apply plan.bin     # do exactly what you looked at\nterraform destroy            # delete everything it made\nterraform output -raw db_url\nterraform console            # try out expressions` },
        { label: 'Read a plan', language: 'text', code: `+    create\n~    change in place\n-    delete\n-/+  delete, then create again: check this is not your database\n<=   read data` },
      ]
    },
    {
      title: 'Building Blocks',
      items: [
        { label: 'Setup', language: 'hcl', code: `terraform {\n  required_version = ">= 1.6"\n  required_providers {\n    aws = {\n      source  = "hashicorp/aws"\n      version = "~> 5.0"      # any 5.x\n    }\n  }\n}\n\nprovider "aws" {\n  region = var.region\n  default_tags { tags = { app = "shop" } }\n}` },
        { label: 'Resources and data', language: 'hcl', code: `resource "aws_s3_bucket" "files" {\n  bucket = "shop-files-\${var.env}"\n}\n\nresource "aws_s3_bucket_versioning" "files" {\n  bucket = aws_s3_bucket.files.id     # using it sets the order too\n  versioning_configuration { status = "Enabled" }\n}\n\ndata "aws_caller_identity" "me" {}    # read something that already exists` },
        { label: 'Variables, locals and outputs', language: 'hcl', code: `variable "env" {\n  type        = string\n  description = "dev or prod"\n  validation {\n    condition     = contains(["dev", "prod"], var.env)\n    error_message = "Use dev or prod."\n  }\n}\nvariable "db_password" {\n  type      = string\n  sensitive = true\n}\nlocals {\n  name = "shop-\${var.env}"\n}\noutput "bucket" {\n  value = aws_s3_bucket.files.arn\n}` },
        { label: 'Set variables', language: 'bash', code: `terraform apply -var="env=dev"\nterraform apply -var-file=prod.tfvars\nexport TF_VAR_db_password="$DB_PASSWORD"\n# terraform.tfvars and *.auto.tfvars are loaded by themselves` },
      ]
    },
    {
      title: 'Logic',
      items: [
        { label: 'for_each and count', language: 'hcl', code: `resource "aws_iam_user" "team" {\n  for_each = toset(["ada", "bob"])\n  name     = each.key\n}\n# aws_iam_user.team["ada"].arn\n\nresource "aws_instance" "bastion" {\n  count         = var.env == "prod" ? 1 : 0     # on or off\n  ami           = var.ami\n  instance_type = "t3.micro"\n}`, note: 'Prefer for_each for lists of things. With count, removing the first item renumbers and rebuilds the rest.' },
        { label: 'Expressions', language: 'hcl', code: `locals {\n  upper   = [for n in var.names : upper(n)]\n  by_id   = { for u in var.users : u.id => u.name }\n  admins  = [for u in var.users : u.name if u.admin]\n  size    = var.env == "prod" ? "large" : "small"\n  tags    = merge(var.tags, { env = var.env })\n  region  = coalesce(var.region, "eu-west-1")\n  config  = jsondecode(file("\${path.module}/config.json"))\n  script  = templatefile("\${path.module}/start.sh", { port = 8080 })\n  ids     = values(aws_iam_user.team)[*].id\n}` },
        { label: 'Dynamic blocks', language: 'hcl', code: `resource "aws_security_group" "web" {\n  name = "web"\n  dynamic "ingress" {\n    for_each = [80, 443]\n    content {\n      from_port   = ingress.value\n      to_port     = ingress.value\n      protocol    = "tcp"\n      cidr_blocks = ["0.0.0.0/0"]\n    }\n  }\n}` },
        { label: 'Lifecycle', language: 'hcl', code: `resource "aws_db_instance" "main" {\n  # ...your settings\n  lifecycle {\n    prevent_destroy       = true\n    create_before_destroy = true\n    ignore_changes        = [password]\n  }\n}` },
      ]
    },
    {
      title: 'Modules & State',
      items: [
        { label: 'Modules', language: 'hcl', code: `module "network" {\n  source  = "terraform-aws-modules/vpc/aws"\n  version = "~> 5.0"\n  name    = local.name\n  cidr    = "10.0.0.0/16"\n}\nmodule "api" {\n  source  = "./modules/service"\n  subnets = module.network.private_subnets\n}` },
        { label: 'Shared state', language: 'hcl', code: `terraform {\n  backend "s3" {\n    bucket       = "my-terraform-state"\n    key          = "shop/prod.tfstate"\n    region       = "eu-west-1"\n    encrypt      = true\n    use_lockfile = true      # one person at a time (Terraform 1.10+)\n  }\n}`, note: 'State can contain passwords in plain text. Keep it private and never commit it to git.' },
        { label: 'Work with state', language: 'bash', code: `terraform state list\nterraform state show aws_s3_bucket.files\nterraform import aws_s3_bucket.files my-old-bucket\nterraform state rm aws_s3_bucket.files     # forget it, don't delete it\nterraform plan -refresh-only               # did someone change things by hand?\nterraform apply -replace=aws_instance.web  # rebuild one thing\nterraform force-unlock LOCK_ID             # only if nobody is running it` },
        { label: 'Rename and import in code', language: 'hcl', code: `moved {\n  from = aws_s3_bucket.files\n  to   = aws_s3_bucket.uploads\n}\nimport {\n  to = aws_s3_bucket.legacy\n  id = "my-old-bucket"\n}` },
      ]
    },
    {
      title: 'Good Habits',
      items: [
        { label: 'Project layout', language: 'text', code: `modules/service/{main,variables,outputs}.tf\nenvs/dev/main.tf      small files that call the modules\nenvs/prod/main.tf     separate state, so dev can't break prod\n\n.gitignore:  .terraform/  *.tfstate*  *.tfvars (if they hold secrets)\nCommit:      .terraform.lock.hcl` },
        { label: 'Test and check', language: 'hcl', code: `# tests/bucket.tftest.hcl, run with: terraform test\nrun "bucket_name" {\n  command = plan\n  variables { env = "dev" }\n  assert {\n    condition     = aws_s3_bucket.files.bucket == "shop-files-dev"\n    error_message = "Wrong bucket name"\n  }\n}` },
        { label: 'Before you apply', language: 'text', code: `Read every "destroy" and "-/+" line\nRun plan in CI on each pull request, apply only after review\nPin provider versions\nTag everything, so costs and owners are clear\nChange one thing at a time` },
      ]
    },
  ]
}

export default terraform
