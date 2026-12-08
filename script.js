// script.js - 吃飽再說 網頁互動功能

document.addEventListener('DOMContentLoaded', () => {
  // 1. 初始化點餐試算功能
  initOrderCalculator();
  
  // 2. 初始化手機版漢堡選單
  initMobileMenu();
  
  // 3. 初始化平滑捲動與 ScrollSpy
  initSmoothScroll();
  
  // 4. 初始化優惠活動彈窗
  initEventModals();
  
  // 5. 初始化回到頂部按鈕
  initBackToTop();
});

/* ===================================================
 * 1. 點餐試算器 (Order Estimator)
 * =================================================== */
function initOrderCalculator() {
  const menuCards = document.querySelectorAll('.menu-card');
  let orderList = {}; // 儲存餐點數量 { '招牌雞腿飯': { price: 100, count: 1 } }

  // 創建底部浮動試算列
  const cartBar = document.createElement('div');
  cartBar.className = 'cart-bar hidden';
  cartBar.innerHTML = `
    <div class="container cart-container">
      <div class="cart-info">
        <span class="cart-count">已選擇 <strong id="total-count">0</strong> 項餐點</span>
        <span class="cart-total">預估金額：<strong id="total-price">$0</strong></span>
      </div>
      <button class="btn btn-primary" id="clear-cart-btn">清空選擇</button>
    </div>
  `;
  document.body.appendChild(cartBar);

  menuCards.forEach(card => {
    const name = card.querySelector('h4').textContent;
    const priceText = card.querySelector('.price').textContent;
    const price = parseInt(priceText.replace('$', ''), 10);

    // 在每個菜單卡片加入 +/- 按鈕控制
    const controlDiv = document.createElement('div');
    controlDiv.className = 'item-control';
    controlDiv.innerHTML = `
      <button class="btn-qty minus-btn" aria-label="減少數量">-</button>
      <span class="item-qty">0</span>
      <button class="btn-qty plus-btn" aria-label="增加數量">+</button>
    `;
    card.appendChild(controlDiv);

    const minusBtn = controlDiv.querySelector('.minus-btn');
    const plusBtn = controlDiv.querySelector('.plus-btn');
    const qtySpan = controlDiv.querySelector('.item-qty');

    plusBtn.addEventListener('click', () => {
      if (!orderList[name]) {
        orderList[name] = { price, count: 0 };
      }
      orderList[name].count++;
      qtySpan.textContent = orderList[name].count;
      updateCartSummary(orderList);
    });

    minusBtn.addEventListener('click', () => {
      if (orderList[name] && orderList[name].count > 0) {
        orderList[name].count--;
        qtySpan.textContent = orderList[name].count;
        if (orderList[name].count === 0) {
          delete orderList[name];
        }
        updateCartSummary(orderList);
      }
    });
  });

  // 清空購物車按鈕
  document.getElementById('clear-cart-btn').addEventListener('click', () => {
    orderList = {};
    document.querySelectorAll('.item-qty').forEach(span => span.textContent = '0');
    updateCartSummary(orderList);
  });
}

// 更新試算列總額與數量
function updateCartSummary(orderList) {
  let totalCount = 0;
  let totalPrice = 0;

  Object.values(orderList).forEach(item => {
    totalCount += item.count;
    totalPrice += item.price * item.count;
  });

  const cartBar = document.querySelector('.cart-bar');
  const totalCountEl = document.getElementById('total-count');
  const totalPriceEl = document.getElementById('total-price');

  totalCountEl.textContent = totalCount;
  totalPriceEl.textContent = `$${totalPrice}`;

  if (totalCount > 0) {
    cartBar.classList.remove('hidden');
  } else {
    cartBar.classList.add('hidden');
  }
}

/* ===================================================
 * 2. 手機版漢堡選單 (Mobile Navigation Menu)
 * =================================================== */
function initMobileMenu() {
  const navContainer = document.querySelector('.nav-container');
  const navMenu = document.querySelector('.nav-menu');

  // 建立漢堡按鈕
  const toggleBtn = document.createElement('button');
  toggleBtn.className = 'nav-toggle';
  toggleBtn.innerHTML = '☰';
  toggleBtn.setAttribute('aria-label', '開關選單');
  navContainer.appendChild(toggleBtn);

  toggleBtn.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    toggleBtn.innerHTML = navMenu.classList.contains('active') ? '✕' : '☰';
  });

  // 點擊選單連結後自動關閉選單
  navMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('active');
      toggleBtn.innerHTML = '☰';
    });
  });
}

/* ===================================================
 * 3. 平滑捲動與 Header 捲動陰影 (Smooth Scroll & Header)
 * =================================================== */
function initSmoothScroll() {
  const navbar = document.querySelector('.navbar');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        const headerOffset = 70;
        const elementPosition = targetEl.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    });
  });
}

/* ===================================================
 * 4. 優惠活動彈窗 (Event Modal)
 * =================================================== */
function initEventModals() {
  const eventCards = document.querySelectorAll('.event-card');

  // 創建 Modal 容器
  const modal = document.createElement('div');
  modal.className = 'modal hidden';
  modal.innerHTML = `
    <div class="modal-overlay"></div>
    <div class="modal-content">
      <button class="modal-close">&times;</button>
      <h3 id="modal-title"></h3>
      <p id="modal-body"></p>
      <div class="modal-footer">
        <button class="btn btn-primary modal-close-btn">知道瞭解</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  const titleEl = modal.querySelector('#modal-title');
  const bodyEl = modal.querySelector('#modal-body');
  const closeBtns = modal.querySelectorAll('.modal-close, .modal-close-btn, .modal-overlay');

  const eventDetails = {
    '學生優惠方案': '憑有效學生證至現場點餐，主餐類全面折抵 $10 元！此優惠可與集點活動同時累積使用。',
    '吃飽集點卡': '單筆消費滿 $100 元即可獲贈 1 點，集滿 10 點可免費兌換 $60 元以下點心一份（如炸雞塊或薯條）。',
    '節慶限定餐點': '逢特定節日（如開學季、中秋節等）將推出限時隱藏版菜單，最新資訊請關注現場公告或官方社群頻道！'
  };

  eventCards.forEach(card => {
    card.style.cursor = 'pointer';
    card.addEventListener('click', () => {
      const cardTitle = card.querySelector('h3').textContent;
      titleEl.textContent = cardTitle;
      bodyEl.textContent = eventDetails[cardTitle] || card.querySelector('p').textContent;
      modal.classList.remove('hidden');
    });
  });

  closeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      modal.classList.add('hidden');
    });
  });
}

/* ===================================================
 * 5. 回到頂部按鈕 (Back to Top)
 * =================================================== */
function initBackToTop() {
  const topBtn = document.createElement('button');
  topBtn.className = 'back-to-top hidden';
  topBtn.innerHTML = '↑';
  topBtn.setAttribute('aria-label', '回到頁首');
  document.body.appendChild(topBtn);

  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
      topBtn.classList.remove('hidden');
    } else {
      topBtn.classList.add('hidden');
    }
  });

  topBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}
