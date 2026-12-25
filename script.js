// Новогодние эффекты, интерактивный подарок и валидация формы
document.addEventListener('DOMContentLoaded', () => {
  const snowLayer = document.querySelector('.snow-layer');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Непрерывный ненавязчивый снегопад; учитываем настройку уменьшения анимации.
  if (!reducedMotion && snowLayer) {
    const flakes = 42;
    for (let i = 0; i < flakes; i++) {
      const flake = document.createElement('span');
      flake.className = 'snowflake';
      flake.setAttribute('aria-hidden', 'true');
      const dotSize = 3 + Math.random() * 6;
      flake.style.width = `${dotSize}px`;
      flake.style.height = `${dotSize}px`;
      flake.style.left = `${Math.random() * 100}%`;
      flake.style.animationDuration = `${9 + Math.random() * 13}s`;
      flake.style.animationDelay = `${Math.random() * -22}s`;
      flake.style.setProperty('--drift', `${-45 + Math.random() * 90}px`);
      snowLayer.appendChild(flake);
    }
  }

  // Плавное появление блоков при прокрутке
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('is-visible'));
  }

  // Мобильное меню
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  menuButton?.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
  });
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
  }));

  // Выбор категории питомца по карточке
  document.querySelectorAll('[data-pet]').forEach(link => {
    link.addEventListener('click', () => {
      const petSelect = document.getElementById('pet');
      if (petSelect) petSelect.value = link.dataset.pet;
    });
  });

  // Маска телефона: форматирование российского номера
  const phone = document.getElementById('phone');
  phone?.addEventListener('input', () => {
    let digits = phone.value.replace(/\D/g, '');
    if (digits.startsWith('8')) digits = '7' + digits.slice(1);
    if (digits.startsWith('7')) digits = digits.slice(1);
    digits = digits.slice(0, 10);
    let formatted = '+7';
    if (digits.length) formatted += ' (' + digits.slice(0, 3);
    if (digits.length >= 3) formatted += ')';
    if (digits.length > 3) formatted += ' ' + digits.slice(3, 6);
    if (digits.length > 6) formatted += '-' + digits.slice(6, 8);
    if (digits.length > 8) formatted += '-' + digits.slice(8, 10);
    phone.value = formatted;
  });

  // Имя: не исправляем введённый текст автоматически — показываем ошибку,
  // если пользователь ввёл цифры, спецсимволы или меньше двух букв.
  const nameField = document.getElementById('name');
  const nameErrorField = document.getElementById('nameError');
  const validateName = () => {
    if (!nameField) return true;
    const value = nameField.value.trim().replace(/\s+/g, ' ');
    const letterCount = (value.match(/\p{L}/gu) || []).length;
    if (!value) {
      nameErrorField.textContent = 'Введите ваше имя.';
    } else if (value.length > 50) {
      nameErrorField.textContent = 'Имя не должно быть длиннее 50 символов.';
    } else if (letterCount < 2) {
      nameErrorField.textContent = 'Имя должно содержать минимум две буквы.';
    } else if (!/^[\p{L}]+(?:[ -][\p{L}]+)*$/u.test(value)) {
      nameErrorField.textContent = 'Цифры и специальные символы в имени не допускаются.';
    } else {
      nameErrorField.textContent = '';
      nameField.removeAttribute('aria-invalid');
      return true;
    }
    nameField.setAttribute('aria-invalid', 'true');
    return false;
  };
  nameField?.addEventListener('input', () => {
    // Значение оставляем без изменений, чтобы пользователь видел введённые символы.
    if (nameField.value.trim()) validateName();
    else {
      nameErrorField.textContent = '';
      nameField.removeAttribute('aria-invalid');
    }
  });
  nameField?.addEventListener('blur', () => {
    nameField.value = nameField.value.trim().replace(/\s+/g, ' ');
    if (nameField.value) validateName();
  });

  // Питомец: обязательное поле — нужно выбрать значение, отличное от пустого.
  const petField = document.getElementById('pet');
  const petErrorField = document.getElementById('petError');
  const validatePet = () => {
    if (!petField) return true;
    if (!petField.value) {
      petErrorField.textContent = 'Выберите животное.';
      petField.setAttribute('aria-invalid', 'true');
      return false;
    }
    petErrorField.textContent = '';
    petField.removeAttribute('aria-invalid');
    return true;
  };
  petField?.addEventListener('change', validatePet);

  const form = document.getElementById('requestForm');
  const success = document.getElementById('formSuccess');
  const toast = document.getElementById('toast');
  const showToast = message => {
    toast.textContent = message;
    toast.classList.add('show');
    window.setTimeout(() => toast.classList.remove('show'), 2600);
  };

  // Интерактивное открытие новогоднего подарка
  const giftBox = document.getElementById('giftBox');
  const openGiftBtn = document.getElementById('openGiftBtn');
  const giftResultText = document.getElementById('giftResultText');
  const giftBadge = document.getElementById('giftBadge');
  const surprises = [
    {
      badge: 'Бонус\nоткрыт!',
      text: 'Праздничный сюрприз: лакомство в подарок к заказу зоотоваров в Омске. Промокод: OMSK2026.'
    },
    {
      badge: 'Для друзей\nв Омске',
      text: 'Новогодний бонус: скидка 10% на праздничную передержку питомца на время зимних каникул в Омске.'
    },
    {
      badge: 'С Новым\nгодом!',
      text: 'Подарок под ёлку: подарочный набор игрушек и угощений. Выберите животное в форме ниже.'
    }
  ];
  let giftIdx = 0;

  function revealGift() {
    if (!giftBox || !giftResultText || !giftBadge) return;
    const item = surprises[giftIdx % surprises.length];
    giftBadge.innerHTML = item.badge.replace('\n', '<br>');
    giftResultText.textContent = item.text;
    giftBox.classList.remove('is-opening');
    void giftBox.offsetWidth;
    giftBox.classList.add('is-opening');
    showToast('Открыт новогодний подарок для питомца.');
    giftIdx++;
  }

  giftBox?.addEventListener('click', revealGift);
  giftBox?.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      revealGift();
    }
  });
  openGiftBtn?.addEventListener('click', revealGift);

  form?.addEventListener('submit', event => {
    event.preventDefault();
    const name = document.getElementById('name');
    const phoneInput = document.getElementById('phone');
    const consent = document.getElementById('consent');
    const nameError = document.getElementById('nameError');
    const phoneError = document.getElementById('phoneError');
    const consentError = document.getElementById('consentError');
    nameError.textContent = '';
    phoneError.textContent = '';
    petErrorField.textContent = '';
    consentError.textContent = '';
    success.classList.remove('visible');

    let valid = true;
    name.value = name.value.trim().replace(/\s+/g, ' ');
    if (!validateName()) valid = false;
    const phoneDigits = phoneInput.value.replace(/\D/g, '');
    if (phoneDigits.length !== 11 || !phoneDigits.startsWith('7')) {
      phoneError.textContent = 'Введите корректный номер телефона.';
      valid = false;
    }
    if (!validatePet()) valid = false;
    if (!consent.checked) {
      consentError.textContent = 'Необходимо дать согласие на обработку данных.';
      valid = false;
    }

    if (!valid) {
      showToast('Пожалуйста, проверьте заполнение формы.');
      return;
    }

    // Верхнее окно подтверждения заявки с контактами организации.
    success.replaceChildren();
    const popupInner = document.createElement('div');
    popupInner.className = 'success-popup-inner';

    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.className = 'success-popup-close';
    closeButton.setAttribute('aria-label', 'Закрыть уведомление');
    closeButton.textContent = '×';
    closeButton.addEventListener('click', () => success.classList.remove('visible'));

    const mark = document.createElement('div');
    mark.className = 'success-popup-mark';
    mark.setAttribute('aria-hidden', 'true');
    mark.textContent = '✓';

    const title = document.createElement('h3');
    title.className = 'success-popup-title';
    title.textContent = `${name.value.trim()}, ваша заявка отправлена!`;

    const message = document.createElement('p');
    message.className = 'success-popup-message';
    message.textContent = 'С вами свяжутся в скором времени!';

    const contacts = document.createElement('div');
    contacts.className = 'success-popup-contacts';
    const phoneLink = document.createElement('a');
    phoneLink.href = 'tel:+73812790404';
    phoneLink.textContent = '+7 (3812) 790404';
    const siteLink = document.createElement('a');
    siteLink.href = 'https://zaisy.ru/';
    siteLink.target = '_blank';
    siteLink.rel = 'noopener noreferrer';
    siteLink.textContent = 'Официальный сайт «Зайцы»';

    contacts.append(phoneLink, siteLink);
    popupInner.append(closeButton, mark, title, message, contacts);
    success.append(popupInner);
    success.classList.add('visible');
    window.clearTimeout(window.__successPopupTimer);
    window.__successPopupTimer = window.setTimeout(() => success.classList.remove('visible'), 9000);
    form.reset();
  });

  document.getElementById('year').textContent = new Date().getFullYear();
});
