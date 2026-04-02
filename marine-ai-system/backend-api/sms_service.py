import os
from twilio.rest import Client

ACCOUNT_SID = os.getenv("TWILIO_ACCOUNT_SID", "your_twilio_sid_here")
AUTH_TOKEN = os.getenv("TWILIO_AUTH_TOKEN", "your_twilio_token_here")
TWILIO_NUMBER = "+15187192891"

client = Client(ACCOUNT_SID, AUTH_TOKEN)

def send_sms(to, message):
    client.messages.create(
        body=message,
        from_=TWILIO_NUMBER,
        to=to
    )