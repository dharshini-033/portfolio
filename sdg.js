
const itemForm = document.getElementById('itemForm');
const productGrid = document.getElementById('productGrid');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const offerFilter = document.getElementById('offerFilter');
const emptyState = document.getElementById('emptyState');
const offerType = document.getElementById('offerType');
const priceField = document.getElementById('priceField');
const priceInput = document.getElementById('price');
const imageInput = document.getElementById('imageFile');

let uploadedItems = [];

// Hide price when Free option is selected
offerType.addEventListener('change', () => {
    const isFree = offerType.value === 'Free';

    priceField.style.opacity = isFree ? '.45' : '1';
    priceInput.disabled = isFree;

    if (isFree) priceInput.value = '';
});

// Prevent HTML injection in user-entered text
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[char]));
}

// Display and filter products
function renderItems() {

    document.querySelectorAll('.user-card')
        .forEach(card => card.remove());

    const query = searchInput.value.trim().toLowerCase();
    const category = categoryFilter.value;
    const offer = offerFilter.value;

    const filtered = uploadedItems.filter(item => {

        const matchesText = (
            item.name + ' ' +
            item.description + ' ' +
            item.category
        ).toLowerCase().includes(query);

        return matchesText &&
            (category === 'all' || item.category === category) &&
            (offer === 'all' || item.offer === offer);
    });

    filtered.forEach(item => {

        const card = document.createElement('article');

        card.className = 'product-card user-card';

        const offerClass =
            item.offer === 'Free' ? 'free-pill' :
            item.offer === 'Exchange' ? 'exchange-pill' :
            'sale-pill';

        const priceText =
            item.offer === 'Free' ? 'Free' :
            item.offer === 'Exchange' ? 'Exchange' :
            '₹' + (item.price || '0');

        const imageContent = item.image
            ? `<img class="user-image"
                src="${item.image}"
                alt="${escapeHTML(item.name)}">`
            : `<span class="product-emoji">📦</span>`;

        card.innerHTML = `
            <div class="product-image has-photo">
                ${imageContent}
                <span class="offer-pill ${offerClass}">
                    ${escapeHTML(item.offer.toUpperCase())}
                </span>
            </div>

            <div class="product-info">
                <span class="category-label">
                    ${escapeHTML(item.category.toUpperCase())}
                </span>

                <h3>${escapeHTML(item.name)}</h3>

                <p class="product-description">
                    ${escapeHTML(item.description)}
                    <br>
                    <b>Condition:</b> ${escapeHTML(item.condition)}
                </p>

                <div class="product-bottom">
                    <strong>${priceText}</strong>

                    <a href="mailto:${encodeURIComponent(item.email)}?subject=${encodeURIComponent('Interested in ' + item.name)}">
                        Contact owner →
                    </a>
                </div>
            </div>
        `;

        productGrid.appendChild(card);
    });

    // Filter sample products
    document.querySelectorAll('.sample-card').forEach(card => {

        const text = card.innerText.toLowerCase();

        const matches =
            text.includes(query) &&
            (category === 'all' || card.dataset.category === category) &&
            (offer === 'all' || card.dataset.offer === offer);

        card.style.display = matches ? '' : 'none';
    });

    const visibleSamples = [
        ...document.querySelectorAll('.sample-card')
    ].some(card => card.style.display !== 'none');

    emptyState.hidden = visibleSamples || filtered.length > 0;

}

// Upload product
itemForm.addEventListener('submit', event => {

    event.preventDefault();

    const file = imageInput.files[0];

    const addItem = imageData => {

        uploadedItems.unshift({

            name: document.getElementById('productName').value.trim(),

            category: document.getElementById('productCategory').value,

            condition: document.getElementById('condition').value,

            description: document.getElementById('description').value.trim(),

            offer: offerType.value,

            price: priceInput.value,

            email: document.getElementById('email').value.trim(),

            image: imageData || ''

        });

        renderItems();

        itemForm.reset();

        priceInput.disabled = false;
        priceField.style.opacity = '1';

        document.getElementById('formMessage').textContent =
            'Your item has been added successfully!';

        document.getElementById('explore')
            .scrollIntoView({ behavior: 'smooth' });
    };

    if (file) {

        if (!file.type.startsWith('image/')) {

            document.getElementById('formMessage').textContent =
                'Please choose an image file.';

            return;
        }

        const reader = new FileReader();

        reader.onload = () => addItem(reader.result);

        reader.readAsDataURL(file);

    } else {

        addItem('');

    }

});

// Search and category filters
[searchInput, categoryFilter, offerFilter].forEach(control => {

    control.addEventListener('input', renderItems);

    control.addEventListener('change', renderItems);

});

// Initial display
renderItems();