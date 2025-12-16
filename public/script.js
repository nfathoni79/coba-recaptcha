// Load site key from backend
async function loadSiteKey() {
  try {
    const response = await fetch('/api/config');
    const config = await response.json();

    // Insert site key into reCAPTCHA div
    const recaptchaDiv = document.querySelector('.g-recaptcha');
    recaptchaDiv.setAttribute('data-sitekey', config.siteKey);
  } catch (error) {
    console.error('Failed to load config:', error);
  }
}

// Load site key when page loads
window.addEventListener('DOMContentLoaded', loadSiteKey);

document.getElementById('contact-form').addEventListener('submit', function (e) {
  e.preventDefault();

  // Get form values
  const name = document.getElementById('name').value;
  const email = document.getElementById('email').value;
  const message = document.getElementById('message').value;

  // Get reCAPTCHA response
  const recaptchaResponse = grecaptcha.getResponse();

  // Check if reCAPTCHA is completed
  if (recaptchaResponse.length === 0) {
    showResponse('Please complete the reCAPTCHA', 'error');
    return;
  }

  // Prepare form data
  const formData = {
    name: name,
    email: email,
    message: message,
    recaptcha: recaptchaResponse
  };

  // Send data to backend for verification
  verifyRecaptcha(formData);
});

function verifyRecaptcha(formData) {
  // Send to backend server
  fetch('/api/verify', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(formData)
  })
  .then(response => response.json())
  .then(data => {
    if (data.success) {
      showResponse('Form submitted successfully!', 'success');
      document.getElementById('contact-form').reset();
      grecaptcha.reset();  // Reset reCAPTCHA
    } else {
      showResponse('reCAPTCHA verification failed. Please try again.', 'error');
      grecaptcha.reset();
    }
  })
  .catch(error => {
    showResponse('An error occurred. Please try again.', 'error');
    console.error('Error:', error);
  });
}

function showResponse(message, type) {
  const responseDiv = document.getElementById('response');
  responseDiv.textContent = message;
  responseDiv.className = 'response ' + type;

  // Hide message after 5 seconds
  setTimeout(() => {
    responseDiv.style.display = 'none';
  }, 5000);
}
