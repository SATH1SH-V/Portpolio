/* ─── script.js ─── */

// ── CURSOR GLOW ──────────────────────────────────────────
const cursorGlow = document.getElementById('cursorGlow');
document.addEventListener('mousemove', e => {
  cursorGlow.style.left = e.clientX + 'px';
  cursorGlow.style.top = e.clientY + 'px';
});

// ── HERO CANVAS (particle star field) ─────────────────────
const canvas = document.getElementById('heroCanvas');
const ctx = canvas.getContext('2d');
let particles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function createParticles() {
  particles = [];
  const count = Math.floor((canvas.width * canvas.height) / 10000);
  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.5 + 0.3,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      alpha: Math.random() * 0.6 + 0.2,
      color: Math.random() > 0.5 ? '0,210,255' : '123,47,255'
    });
  }
}

function drawParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${p.color},${p.alpha})`;
    ctx.fill();
    p.x += p.vx;
    p.y += p.vy;
    if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
    if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
  });

  // draw connecting lines
  particles.forEach((a, i) => {
    particles.slice(i + 1).forEach(b => {
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (dist < 100) {
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = `rgba(0,210,255,${0.08 * (1 - dist / 100)})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    });
  });

  requestAnimationFrame(drawParticles);
}

resizeCanvas();
createParticles();
drawParticles();
window.addEventListener('resize', () => { resizeCanvas(); createParticles(); });

// ── TYPING EFFECT ─────────────────────────────────────────
const roles = [
  'Full-Stack Developer',
  'Software Engineer',
  'Problem Solver',
  'Java Developer',
  'React Developer'
];
let roleIdx = 0, charIdx = 0, deleting = false;
const roleEl = document.getElementById('roleText');

function typeRole() {
  const current = roles[roleIdx];
  if (!deleting) {
    roleEl.textContent = current.slice(0, ++charIdx);
    if (charIdx === current.length) {
      deleting = true;
      setTimeout(typeRole, 1800);
      return;
    }
  } else {
    roleEl.textContent = current.slice(0, --charIdx);
    if (charIdx === 0) {
      deleting = false;
      roleIdx = (roleIdx + 1) % roles.length;
    }
  }
  setTimeout(typeRole, deleting ? 55 : 90);
}
typeRole();

// ── NAVBAR SCROLL ─────────────────────────────────────────
const navbar = document.getElementById('navbar');
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('section[id]');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
  // active nav link
  let current = '';
  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 120) current = sec.id;
  });
  navLinks.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === '#' + current);
  });
});

// ── HAMBURGER ─────────────────────────────────────────────
const hamburger = document.getElementById('hamburger');
const navLinksWrap = document.getElementById('navLinks');
hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinksWrap.classList.toggle('open');
});
navLinksWrap.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinksWrap.classList.remove('open');
  });
});

// ── SCROLL REVEAL ─────────────────────────────────────────
const revealEls = document.querySelectorAll(
  '.stat-card, .edu-item, .skill-category, .timeline-card, .project-card, .achieve-card, .contact-item'
);
revealEls.forEach(el => el.classList.add('reveal'));

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

revealEls.forEach(el => observer.observe(el));

// ── CONTACT FORM ──────────────────────────────────────────
async function handleFormSubmit(e) {
  e.preventDefault();
  const form = document.getElementById('contact-form');
  const btn = document.getElementById('btn-send-msg');
  const successMsg = document.getElementById('form-success');

  btn.innerHTML = '<span>Sending…</span>';
  btn.disabled = true;

  // Collect form data
  const formData = new FormData(form);
  // IMPORTANT: Replace the string below with your Web3Forms access key
  formData.append("access_key", "20ac208f-7d12-4eb2-9099-6697222d4447");

  // --- Add Email Customizations for a Neater Admin Experience ---
  // Sets the email subject dynamically based on the form input
  formData.append("subject", "🔥 New Portfolio Contact: " + (formData.get("_subject") || formData.get("name")));
  // Masks the sender name so it looks like an official notification
  formData.append("from_name", "Portfolio Notification Center");
  // Maps the "Reply" button in your email directly to the user who filled out the form
  formData.append("replyto", formData.get("email"));

  try {
    const response = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      body: formData
    });

    if (response.ok) {
      form.reset();
      successMsg.style.display = 'block';
      successMsg.innerText = "Message sent! I'll get back to you soon.";
      successMsg.style.color = "#00d2ff"; // Green/Cyan highlight color
    } else {
      successMsg.style.display = 'block';
      successMsg.innerText = "Failed to send message. Please try again.";
      successMsg.style.color = "#ff4a4a"; // Red error color
    }
  } catch (error) {
    successMsg.style.display = 'block';
    successMsg.innerText = "Error sending message. Please try again.";
    successMsg.style.color = "#ff4a4a";
  }

  // Restore button state
  btn.innerHTML = '<span>Send Message</span><svg viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>';
  btn.disabled = false;
  setTimeout(() => { successMsg.style.display = 'none'; }, 4000);
}

// ── SCROLL HINT HIDE ──────────────────────────────────────
const scrollHint = document.getElementById('scrollHint');
window.addEventListener('scroll', () => {
  if (window.scrollY > 80) scrollHint.style.opacity = '0';
  else scrollHint.style.opacity = '1';
}, { passive: true });
