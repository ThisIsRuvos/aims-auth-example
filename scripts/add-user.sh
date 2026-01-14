#!/bin/bash

# Script to add a new FusionAuth user and register them to the application
# Usage: ./add-user.sh [email] [username] [fullName] [password] [jurisdiction_id] [userId]
#   If arguments are omitted, the script will prompt for them interactively

set -euo pipefail

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Load environment variables from backend/.env if it exists
if [ -f "backend/.env" ]; then
  export $(grep -v '^#' backend/.env | xargs)
fi

# Configuration with defaults
FUSIONAUTH_ISSUER="${FUSIONAUTH_ISSUER:-http://localhost:9011}"
FUSIONAUTH_API_KEY="${FUSIONAUTH_API_KEY:-4737ea8520bd454caabb7cb3d36e14bc1832c0d3f70a4189b82598670f11b1bd}"
FUSIONAUTH_TENANT_ID="${FUSIONAUTH_TENANT_ID:-20c781a8-8244-422b-ab76-0dd78a9f0876}"
FUSIONAUTH_APPLICATION_ID="${FUSIONAUTH_APPLICATION_ID:-3f42e83b-175f-4dd7-948a-6e723cb1ad66}"

# Function to print error and exit
error() {
  echo -e "${RED}Error: $1${NC}" >&2
  exit 1
}

# Function to print success message
success() {
  echo -e "${GREEN}✓ $1${NC}"
}

# Function to print info message
info() {
  echo -e "${YELLOW}ℹ $1${NC}"
}

# Validate required environment variables
if [ -z "$FUSIONAUTH_API_KEY" ]; then
  error "FUSIONAUTH_API_KEY environment variable is not set. Set it in backend/.env or export it."
fi

# Generate UUID (requires uuidgen command, fallback to /dev/urandom if not available)
generate_uuid() {
  if command -v uuidgen &> /dev/null; then
    uuidgen | tr '[:upper:]' '[:lower:]'
  else
    # Fallback: generate UUID v4 manually
    cat /dev/urandom | tr -dc '0-9a-f' | fold -w 32 | head -n 1 | sed 's/\(........\)\(....\)\(....\)\(....\)\(............\)/\1-\2-\3-\4-\5/'
  fi
}

# Get user input (from args or prompt)
get_input() {
  local prompt="${1:-}"
  local default="${2:-}"
  local value="${3:-}"
  
  if [ -n "$value" ]; then
    echo "$value"
  elif [ -n "$default" ]; then
    read -p "$prompt [$default]: " input
    echo "${input:-$default}"
  else
    read -p "$prompt: " input
    echo "$input"
  fi
}

# Parse command line arguments
EMAIL="${1:-}"
USERNAME="${2:-}"
FULL_NAME="${3:-}"
PASSWORD="${4:-}"
JURISDICTION_ID="${5:-}"
USER_ID="${6:-}"

# Collect user information
if [ -z "$EMAIL" ]; then
  EMAIL=$(get_input "Email")
fi

if [ -z "$USERNAME" ]; then
  # Default username from email if not provided
  DEFAULT_USERNAME=$(echo "$EMAIL" | cut -d'@' -f1)
  USERNAME=$(get_input "Username" "$DEFAULT_USERNAME")
fi

if [ -z "$FULL_NAME" ]; then
  FULL_NAME=$(get_input "Full Name")
fi

if [ -z "$PASSWORD" ]; then
  read -sp "Password: " PASSWORD
  echo
  read -sp "Confirm Password: " PASSWORD_CONFIRM
  echo
  if [ "$PASSWORD" != "$PASSWORD_CONFIRM" ]; then
    error "Passwords do not match"
  fi
fi

if [ -z "$JURISDICTION_ID" ]; then
  info "Available jurisdictions: AK, AL, AR, AS, AZ, CA, CO, CT, DC, DE, FL, GA, GU, HI, IA, ID, IL, IN, KS, KY, LA, MA, MD, ME, MI, MN, MO, MP, MS, MT, NC, ND, NE, NH, NJ, NM, NV, NY, OH, OK, OR, PA, PR, RI, SC, SD, TN, TX, UT, VA, VI, VT, WA, WI, WV, WY"
  JURISDICTION_ID=$(get_input "Jurisdiction ID (jurisdiction abbreviation)")
fi

# Generate user ID if not provided
if [ -z "$USER_ID" ]; then
  USER_ID=$(generate_uuid)
  info "Generated user ID: $USER_ID"
fi

# Validate inputs
if [ -z "$EMAIL" ] || [ -z "$USERNAME" ] || [ -z "$FULL_NAME" ] || [ -z "$PASSWORD" ] || [ -z "$JURISDICTION_ID" ]; then
  error "All fields are required"
fi

# Validate email format (basic check)
if ! echo "$EMAIL" | grep -qE '^[^@]+@[^@]+\.[^@]+$'; then
  error "Invalid email format"
fi

# Validate jurisdiction ID format (2 uppercase letters)
if ! echo "$JURISDICTION_ID" | grep -qE '^[A-Z]{2}$'; then
  error "Jurisdiction ID must be a 2-letter uppercase state code (e.g., CA, NY, DC)"
fi

info "Creating user in FusionAuth..."
info "  Email: $EMAIL"
info "  Username: $USERNAME"
info "  Full Name: $FULL_NAME"
info "  Jurisdiction: $JURISDICTION_ID"
info "  User ID: $USER_ID"

# Create user
CREATE_USER_RESPONSE=$(curl -s -w "\n%{http_code}" \
  -X POST \
  -H "Authorization: $FUSIONAUTH_API_KEY" \
  -H "Content-Type: application/json" \
  -H "X-FusionAuth-TenantId: $FUSIONAUTH_TENANT_ID" \
  -d "{
    \"user\": {
      \"email\": \"$EMAIL\",
      \"username\": \"$USERNAME\",
      \"fullName\": \"$FULL_NAME\",
      \"password\": \"$PASSWORD\",
      \"passwordChangeRequired\": false
    }
  }" \
  "$FUSIONAUTH_ISSUER/api/user/$USER_ID")

HTTP_CODE=$(echo "$CREATE_USER_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$CREATE_USER_RESPONSE" | sed '$d')

if [ "$HTTP_CODE" -eq 200 ] || [ "$HTTP_CODE" -eq 201 ]; then
  success "User created successfully"
else
  # Check if user already exists (409 Conflict)
  if [ "$HTTP_CODE" -eq 409 ]; then
    info "User already exists, proceeding to create/update registration..."
  else
    error "Failed to create user. HTTP $HTTP_CODE\nResponse: $RESPONSE_BODY"
  fi
fi

# Create registration
info "Creating registration for application..."

CREATE_REGISTRATION_RESPONSE=$(curl -s -w "\n%{http_code}" \
  -X POST \
  -H "Authorization: $FUSIONAUTH_API_KEY" \
  -H "Content-Type: application/json" \
  -H "X-FusionAuth-TenantId: $FUSIONAUTH_TENANT_ID" \
  -d "{
    \"registration\": {
      \"applicationId\": \"$FUSIONAUTH_APPLICATION_ID\",
      \"data\": {
        \"jurisdiction_id\": \"$JURISDICTION_ID\"
      }
    }
  }" \
  "$FUSIONAUTH_ISSUER/api/user/registration/$USER_ID")

HTTP_CODE=$(echo "$CREATE_REGISTRATION_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$CREATE_REGISTRATION_RESPONSE" | sed '$d')

if [ "$HTTP_CODE" -eq 200 ] || [ "$HTTP_CODE" -eq 201 ]; then
  success "Registration created successfully"
  echo
  success "User is ready to authenticate!"
  info "User can now log in with:"
  info "  Email: $EMAIL"
  info "  Username: $USERNAME"
  info "  Password: [as entered]"
else
  error "Failed to create registration. HTTP $HTTP_CODE\nResponse: $RESPONSE_BODY"
fi

