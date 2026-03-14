  // ── COUNTER ANIMATION ──
  function animateCounter(el, target) {
    let start = 0;
    const duration = 1800;
    const startTime = performance.now();
    function update(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(update);
      else el.textContent = target + (el.dataset.suffix || '');
    }
    requestAnimationFrame(update);
  }

  // ── SCROLL REVEAL ──
  const revealEls = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver(entries => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        setTimeout(() => e.target.classList.add('visible'), i * 80);
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });
  revealEls.forEach(el => observer.observe(el));

  // Counter trigger
  const counters = document.querySelectorAll('.stat-num[data-count]');
  const counterObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        animateCounter(e.target, +e.target.dataset.count);
        counterObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(c => counterObs.observe(c));

  // ── NAV SCROLL ──
  window.addEventListener('scroll', () => {
    const nav = document.getElementById('navbar');
    nav.style.padding = window.scrollY > 60 ? '12px 60px' : '18px 60px';
  });

  // ── MOBILE MENU ──
  function toggleMenu() {
    const menu = document.getElementById('mobileMenu');
    menu.style.display = menu.style.display === 'flex' ? 'none' : 'flex';
  }

  // ── GENDER TOGGLE ──
  let gender = 'male', goal = 'loss';
  function setGender(g) {
    gender = g;
    document.getElementById('male-btn').classList.toggle('active', g === 'male');
    document.getElementById('female-btn').classList.toggle('active', g === 'female');
  }
  function setGoal(g) {
    goal = g;
    ['goal-loss','goal-maintain','goal-gain'].forEach(id => {
      document.getElementById(id).classList.toggle('active', id === 'goal-'+g);
    });
  }

  // ── TDEE CALCULATOR ──
  function calculateTDEE() {
    const age = +document.getElementById('calc-age').value;
    const height = +document.getElementById('calc-height').value;
    const weight = +document.getElementById('calc-weight').value;
    const activity = +document.getElementById('calc-activity').value;

    if (!age || !height || !weight) {
      alert('Please fill in all fields!'); return;
    }

    // Mifflin-St Jeor
    let bmr;
    if (gender === 'male') {
      bmr = 10 * weight + 6.25 * height - 5 * age + 5;
    } else {
      bmr = 10 * weight + 6.25 * height - 5 * age - 161;
    }
    let tdee = Math.round(bmr * activity);

    // Adjust for goal
    let targetCal = tdee;
    let pRatio = 0.30, cRatio = 0.45, fRatio = 0.25;
    if (goal === 'loss') {
      targetCal = Math.round(tdee * 0.8);
      pRatio = 0.35; cRatio = 0.40; fRatio = 0.25;
    } else if (goal === 'gain') {
      targetCal = Math.round(tdee * 1.1);
      pRatio = 0.30; cRatio = 0.50; fRatio = 0.20;
    }

    const protein = Math.round((targetCal * pRatio) / 4);
    const carbs   = Math.round((targetCal * cRatio) / 4);
    const fats    = Math.round((targetCal * fRatio) / 9);
    const bmi     = (weight / ((height/100) ** 2)).toFixed(1);

    let bmiCat, bmiColor, tip;
    if      (bmi < 18.5) { bmiCat='Underweight'; bmiColor='#4fc3f7'; tip='You\'re underweight. Focus on high-calorie nutritious foods and strength training to build muscle mass.'; }
    else if (bmi < 25)   { bmiCat='Normal Weight'; bmiColor='#66bb6a'; tip='Great BMI! Maintain with balanced nutrition and consistent training.'; }
    else if (bmi < 30)   { bmiCat='Overweight'; bmiColor='#ffb300'; tip='A small calorie deficit with progressive training will help you reach your ideal weight.'; }
    else                 { bmiCat='Obese'; bmiColor='#FF4D00'; tip='Time to start your Fat2Fit journey! Our weight loss program is specifically designed for you.'; }

    document.getElementById('results-placeholder').style.display = 'none';
    document.getElementById('results-content').style.display = 'block';
    document.getElementById('result-calories').textContent = targetCal.toLocaleString();
    document.getElementById('val-p').textContent = protein + 'g';
    document.getElementById('val-c').textContent = carbs + 'g';
    document.getElementById('val-f').textContent = fats + 'g';
    document.getElementById('bar-p').style.width = (pRatio * 100) + '%';
    document.getElementById('bar-c').style.width = (cRatio * 100) + '%';
    document.getElementById('bar-f').style.width = (fRatio * 100) + '%';
    document.getElementById('result-bmi').textContent = bmi;
    document.getElementById('result-bmi').style.color = bmiColor;
    document.getElementById('result-bmi-cat').textContent = bmiCat;
    document.getElementById('result-bmi-cat').style.color = bmiColor;
    document.getElementById('result-tip').textContent = tip;
    document.getElementById('results-content').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // ── VIDEO MODAL ──
  function openVideoModal(info) {
    document.getElementById('modal-video-info').textContent = info;
    document.getElementById('videoModal').classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeVideoModal() {
    document.getElementById('videoModal').classList.remove('open');
    document.body.style.overflow = '';
  }
  document.getElementById('videoModal').addEventListener('click', e => {
    if (e.target === document.getElementById('videoModal')) closeVideoModal();
  });

  function scrollToPlan() {
    document.getElementById('location').scrollIntoView({ behavior: 'smooth' });
  }

  // ── SMOOTH ACTIVE NAV ──
  const sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - 100) current = s.id;
    });
    document.querySelectorAll('.nav-links a').forEach(a => {
      a.style.color = a.getAttribute('href') === '#' + current ? '#FF4D00' : '';
    });
  });