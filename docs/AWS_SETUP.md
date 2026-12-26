# AWS preparation

No AWS resources were provisioned. Review costs and obtain approval first. Choose an appropriate region and a small, patched Ubuntu EC2 instance. Prefer Systems Manager access or restrict SSH to a trusted address. Permit inbound HTTPS and only necessary HTTP for redirects and certificate issuance. Keep ports 3001, 8080 and 9099 private.

Attach an EC2 instance role scoped to the designated private bucket. Permit PutObject and GetObject under incoming/ and clean/ and DeleteObject only under incoming/. Block public access, require TLS and encryption, and allow browser PUT only from the storefront origin with Content-Type and If-None-Match. Set a lifecycle rule for abandoned incoming objects. Decide retention for clean images before enabling deletion. Keep a separate distribution policy for reviewed public assets. Never expose private documents through that distribution.

The API accepts JPEG, PNG and WebP images up to 5 MB, checks decoded format and pixel limits, and re-encodes WebP. Test signed header enforcement, cross-user denial, expiration, malformed files and cleanup before enabling. No PDF, malware scanner or public image publication pipeline is configured.
