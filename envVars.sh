export IS_DEV=$(grep IS_DEV .env | cut -d '=' -f2)
export SENDER_EMAIL=$(grep SENDER_EMAIL .env | cut -d '=' -f2)

echo "Environment variables set!"