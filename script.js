// Updated script with: 5% discount for 2 courses, 15% VAT, map on contact page, six-week courses support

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
    function removeFromCart(name) {
        let cart = getCart();
        cart = cart.filter(i => i.name !== name);
        saveCart(cart);
    }

    function flashAdded(name) {
        const tmp = document.createElement('div');
        tmp.textContent = name + ' added';
        Object.assign(tmp.style, {
            position: 'fixed', right: '20px', bottom: '20px', background: '#2c6aa1',
            color: 'white', padding: '10px 14px', borderRadius: '6px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.2)', zIndex: 2000
        });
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
        let subtotal = 0;

        cart.forEach(item => {
            const li = document.createElement('li');
            li.style.display = 'flex';
            li.style.justifyContent = 'space-between';
            const qty = item.qty || 1;
            const itemTotal = (item.price || 0) * qty;
            li.innerHTML = `<span>${escapeHtml(item.name)}${qty > 1 ? ' x' + qty : ''}</span><span>R${itemTotal.toLocaleString()}</span>`;
            summaryList.appendChild(li);
            subtotal += itemTotal;
        });

        // Apply discount: 5 percent when selecting 2 courses
        let discount = 0;
        if (cart.length >= 2) {
            discount = subtotal * 0.05;
        }

        // VAT 15 percent
        const vat = (subtotal - discount) * 0.15;
        const total = subtotal - discount + vat;

        totalEl.textContent = `Subtotal: R${subtotal.toLocaleString()} | Discount: R${discount.toLocaleString()} | VAT: R${vat.toLocaleString()} | Total: R${total.toLocaleString()}`;
    }

    // checkout / clear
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

    // Mobile menu
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');
    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('active');
            navLinks.classList.toggle('active');
        });
    }

    // Curriculum modal
    const curriculumModal = document.getElementById('curriculumModal');
    const curriculumContent = document.getElementById('curriculumContent');
    const closeModal = document.getElementById('closeModal');

    const curriculumMap = {
        'childcare': '<h3>Childcare Six Week Course</h3><ul><li>Advanced learning</li><li>Practical modules</li></ul>',
        'culinary': '<h3>Culinary Six Week Course</h3><ul><li>Kitchen mastery</li><li>Food science</li></ul>',
        'home-management': '<h3>Home Management Six Week Course</h3><ul><li>Cleaning systems</li><li>Household workflow</li></ul>',
        'personal-assistant': '<h3>Personal Assistant Six Week Course</h3><ul><li>Admin skills</li><li>Organization</li></ul>',
        'elderly-care': '<h3>Elderly Care Six Week Course</h3><ul><li>Basics</li><li>Daily patient management</li></ul>',
        'pet-care': '<h3>Pet Care Six Week Course</h3><ul><li>Feeding</li><li>Health routines</li></ul>'
    };

    document.querySelectorAll('.curriculum-btn').forEach(btn => {
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            const key = this.dataset.course;
            curriculumContent.innerHTML = curriculumMap[key] || '<p>Coming soon.</p>';
            curriculumModal.classList.add('active');
        });
    });

    if (closeModal) closeModal.addEventListener('click', () => curriculumModal.classList.remove('active'));
    if (curriculumModal) curriculumModal.addEventListener('click', e => { if (e.target === curriculumModal) curriculumModal.classList.remove('active'); });

    // Contact form
    const contactForm = document.getElementById('contactForm');
    const contactSuccess = document.getElementById('contactSuccess');
    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();
            contactForm.reset();
            if (contactSuccess) {
                contactSuccess.classList.add('show');
                setTimeout(() => contactSuccess.classList.remove('show'), 3000);
            }
        });
    }

    // Map on contact page
    function initContactMap() {
        const mapDiv = document.getElementById('contactMap');
        if (!mapDiv) return;

        new google.maps.Map(mapDiv, {
            zoom: 6,
            center: { lat: -29.5, lng: 24.7 }
        });
    }

    // Main init
    updateCartCount();
    initialSyncCheckboxes();
    initContactMap();
});
