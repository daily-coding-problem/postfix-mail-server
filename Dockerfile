# Use an official Postfix image as the base image
FROM debian:bookworm-slim

# Set environment variables for non-interactive installations
ENV DEBIAN_FRONTEND=noninteractive

# Install Postfix and dependencies
RUN apt-get update && \
    apt-get install -y postfix mailutils libsasl2-modules && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/*

# Copy the Postfix configuration file
COPY postfix/main.cf /etc/postfix/main.cf

# Copy sasl_passwd file and set permissions
COPY postfix/sasl_passwd /etc/postfix/sasl_passwd
RUN postmap /etc/postfix/sasl_passwd && \
    chown root:root /etc/postfix/sasl_passwd /etc/postfix/sasl_passwd.db && \
    chmod 600 /etc/postfix/sasl_passwd /etc/postfix/sasl_passwd.db

# Expose port 25 (SMTP)
EXPOSE 25

# Start Postfix in the foreground; `postfix start` returns at once and the container exits.
# The relay client is chrooted, and start-fg leaves the chroot without the files it needs to
# look up names. Copy them at start, because Docker writes them only then.
CMD ["sh", "-c", "cp /etc/hosts /etc/nsswitch.conf /etc/resolv.conf /etc/services /var/spool/postfix/etc/ && exec postfix start-fg"]
