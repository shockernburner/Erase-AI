# Database copy tool for the move from Replit (built by aws-v2.yml, pushed to
# ECR eraseai/tools). PostgreSQL 18 client tools read dumps made by pg_dump 18
# or older and restore into the PostgreSQL 16 server.
FROM postgres:18-bookworm
RUN apt-get update \
 && apt-get install -y --no-install-recommends awscli \
 && rm -rf /var/lib/apt/lists/*
COPY db-tool.sh /usr/local/bin/db-tool
RUN chmod 755 /usr/local/bin/db-tool
ENTRYPOINT ["/usr/local/bin/db-tool"]
