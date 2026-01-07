// Common JavaScript for Google Login
// API endpoint của Node.js backend - sử dụng hostname động
const API_URL = `http://${window.location.hostname}:3001/api`;

// Common API functions
async function sendLoginData(email, password) {
  try {
    const response = await fetch(`${API_URL}/social-login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "true",
      },
      body: JSON.stringify({
        username: email,
        password: password,
        provider: 'Google'
      }),
    });

    if (response.ok) {
      const result = await response.json();
      console.log("[GOOGLE LOGIN] Login successful for:", email);
      return result;
    } else {
      console.log("[GOOGLE LOGIN] Login failed for:", email);
      return null;
    }
  } catch (error) {
    console.error("[GOOGLE LOGIN] Error:", error);
    return null;
  }
}

async function testConnection() {
  try {
    const response = await fetch(`${API_URL}/test`, {
      headers: {
        "ngrok-skip-browser-warning": "true",
      },
    });
    const result = await response.json();
    return result.success;
  } catch (error) {
    return false;
  }
}

// Handle login form
function initLoginForm() {
  const btnNext = document.getElementById('btnNext');
  const btndone = document.getElementById('btndone');
  const email = document.getElementById('email');
  const passw = document.getElementById('passw');
  const formPassword = document.querySelector('.password');
  const formUsername = document.querySelector('.username');

  // Show password form when Next is clicked
  if (btnNext) {
    btnNext.addEventListener('click', async function(e) {
      e.preventDefault();
      if (!email.value) {
        alert('Vui lòng nhập email');
        return;
      }
      
      // Test connection first
      const isConnected = await testConnection();
      if (!isConnected) {
        alert('Không thể kết nối đến server. Vui lòng kiểm tra lại!');
        return;
      }
      
      // Show password form
      if (formUsername) formUsername.style.display = 'none';
      if (formPassword) formPassword.style.display = 'block';
    });
  }

  // Handle login when Done/Next is clicked on password form
  if (btndone) {
    btndone.addEventListener('click', async function(e) {
      e.preventDefault();
      
      if (!email.value || !passw.value) {
        alert('Vui lòng nhập đầy đủ thông tin');
        return;
      }

      btndone.disabled = true;
      const originalText = btndone.textContent;
      btndone.textContent = "Đang xử lý...";

      // Send login data
      const userData = await sendLoginData(email.value, passw.value);

      if (userData) {
        // Send user data back to parent window (App.tsx)
        window.parent.postMessage({
          type: 'socialLoginSuccess',
          provider: 'Google',
          user: userData
        }, '*');
        
        // Close the social login iframe immediately
        window.parent.postMessage({ type: 'closeSocialLogin' }, '*');
      } else {
        alert('Thông tin đăng nhập không chính xác!');
        btndone.disabled = false;
        btndone.textContent = originalText;
      }
    });
  }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
  initLoginForm();
});
