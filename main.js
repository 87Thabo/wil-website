document.addEventListener('DOMContentLoaded', function () {
    const STORAGE_KEY = 'dw_cart';

    function getCart() {
        try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
        catch (e) { return []; }
    }
    function saveCart(cart) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
        updateCartCount();
    }
    function updateCartCount() {
        const cart = getCart();
        const count = cart.reduce((s, i) => s + (i.qty || 1), 0);
        const el = document.getElementById('cartCount');
        if (el) el.textContent = count;
    }
    function findIndex(cart, name) {
        return cart.findIndex(i => i.name === name);
    }
    function addToCartItem(item) {
        const cart = getCart();
        const idx = findIndex(cart, item.name);
        if (idx > -1) {
            cart[idx].qty = (cart[idx].qty || 1) + 1;
        } else {
            cart.push(Object.assign({ qty: 1 }, item));
        }
        saveCart(cart);
        flashAdded(item.name);
    }
    // remove all entries matching name (used for unchecking & explicit remove)
    function removeFromCart(name) {
        let cart = getCart();
        cart = cart.filter(i => i.name !== name);
        saveCart(cart);
    }

    function flashAdded(name) {
        const tmp = document.createElement('div');
        tmp.textContent = name + ' added';
        tmp.style.position = 'fixed';
        tmp.style.right = '20px';
        tmp.style.bottom = '20px';
        tmp.style.background = '#2c6aa1';
        tmp.style.color = 'white';
        tmp.style.padding = '10px 14px';
        tmp.style.borderRadius = '6px';
        tmp.style.boxShadow = '0 4px 12px rgba(0,0,0,0.2)';
        tmp.style.zIndex = 2000;
        document.body.appendChild(tmp);
        setTimeout(() => tmp.remove(), 1300);
    }

    // Add-to-cart buttons
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            const name = this.dataset.name;
            const price = Number(this.dataset.price || 0);
            if (!name) return;
            addToCartItem({ name, price });
        });
    });

    // Calculator checkbox sync
    document.querySelectorAll('#fee-calculator .calculator-option input[type="checkbox"]').forEach(chk => {
        chk.addEventListener('change', function () {
            const name = this.dataset.name;
            const price = Number(this.dataset.price || 0);
            if (!name) return;
            if (this.checked) addToCartItem({ name, price });
            else removeFromCart(name);
            rebuildCalculatorSummary();
        });
    });

    function rebuildCalculatorSummary() {
        const summaryList = document.getElementById('summaryList');
        const totalEl = document.getElementById('calculatorTotal');
        if (!summaryList || !totalEl) return;
        const cart = getCart();
        summaryList.innerHTML = '';
        let total = 0;
        cart.forEach(item => {
            const li = document.createElement('li');
            li.style.display = 'flex';
            li.style.justifyContent = 'space-between';
            li.style.alignItems = 'center';
            const qty = item.qty || 1;
            const itemTotal = (item.price || 0) * qty;
            li.innerHTML = '<span>' + escapeHtml(item.name) + (qty > 1 ? ' x' + qty : '') + '</span><span>R' + itemTotal.toLocaleString() + '</span>';
            summaryList.appendChild(li);
            total += itemTotal;
        });
        totalEl.textContent = 'Total: R' + total.toLocaleString();
    }

    // checkout / clear buttons
    const proceedBtn = document.getElementById('proceedCheckout');
    if (proceedBtn) proceedBtn.addEventListener('click', function () {
        rebuildCalculatorSummary();
        window.location.href = 'checkout.html';
    });
    const clearBtn = document.getElementById('clearSelection');
    if (clearBtn) clearBtn.addEventListener('click', function () {
        document.querySelectorAll('#fee-calculator .calculator-option input[type="checkbox"]').forEach(chk => chk.checked = false);
        localStorage.removeItem(STORAGE_KEY);
        updateCartCount();
        rebuildCalculatorSummary();
    });

    function initialSyncCheckboxes() {
        const cart = getCart();
        document.querySelectorAll('#fee-calculator .calculator-option input[type="checkbox"]').forEach(chk => {
            const name = chk.dataset.name;
            chk.checked = !!cart.find(i => i.name === name);
        });
        rebuildCalculatorSummary();
    }

    // Menu toggle (mobile)
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');
    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', function () {
            this.classList.toggle('active');
            navLinks.classList.toggle('active');
        });
    }

    // Curriculum modal: populate minimal content
    const curriculumModal = document.getElementById('curriculumModal');
    const curriculumContent = document.getElementById('curriculumContent');
    const closeModal = document.getElementById('closeModal');
    const curriculumMap = {
        'childcare': '<h3>Advanced Childcare & Early Education — Curriculum</h3><ul><li>Child development theory</li><li>Safety & first aid</li><li>Educational activities</li></ul>',
        'culinary': '<h3>Culinary Skills — Curriculum</h3><ul><li>Knife skills & kitchen safety</li><li>Meal planning & nutrition</li><li>International cuisines</li></ul>',
        'home-management': '<h3>Home Management — Curriculum</h3><ul><li>Cleaning systems</li><li>Inventory & budgeting</li><li>Time management</li></ul>',
        'personal-assistant': '<h3>Personal Assistant — Curriculum</h3><ul><li>Scheduling & correspondence</li><li>Basic bookkeeping</li><li>Confidentiality & professionalism</li></ul>',
        'elderly-care': '<h3>Elderly Care — Curriculum</h3><ul><li>Mobility assistance</li><li>Medication & monitoring basics</li><li>Companionship skills</li></ul>',
        'pet-care': '<h3>Pet Care — Curriculum</h3><ul><li>Animal behaviour basics</li><li>Grooming & feeding</li><li>Exercise routines</li></ul>'
    };
    document.querySelectorAll('.curriculum-btn').forEach(btn => {
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            const key = this.dataset.course;
            if (!curriculumModal || !curriculumContent) return;
            curriculumContent.innerHTML = curriculumMap[key] || '<p>Curriculum details coming soon.</p>';
            curriculumModal.classList.add('active');
        });
    });
    if (closeModal) closeModal.addEventListener('click', () => curriculumModal.classList.remove('active'));
    if (curriculumModal) curriculumModal.addEventListener('click', function (e) { if (e.target === this) this.classList.remove('active'); });

    // Contact form simple handler
    const contactForm = document.getElementById('contactForm');
    const contactSuccess = document.getElementById('contactSuccess');
    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();
            // simple demo behaviour: show success and reset
            contactForm.reset();
            if (contactSuccess) {
                contactSuccess.classList.add('show');
                setTimeout(() => contactSuccess.classList.remove('show'), 3000);
            }
        });
    }

    // small helper
    function escapeHtml(s) { return (s + '').replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

    // init
    updateCartCount();
    initialSyncCheckboxes();
});
