// Stock Management System
let stockItems = [];
let editingIndex = -1;
let currentPage = 1;
let itemsPerPage = 10;
let filteredItems = [];

// Load data from localStorage on page load
document.addEventListener('DOMContentLoaded', () => {
    loadStockData();
    filteredItems = stockItems;
    renderTable();
    updateSummary();

    // Add Stock button click
    document.getElementById('addStockBtn').addEventListener('click', openAddStockModal);

    // Form submission
    document.getElementById('stockForm').addEventListener('submit', addStockItem);

    // Auto-calculate total price
    document.getElementById('units').addEventListener('input', calculateTotal);
    document.getElementById('buyingPrice').addEventListener('input', calculateTotal);

    // Edit form auto-calculate
    document.getElementById('editUnits').addEventListener('input', calculateEditTotal);
    document.getElementById('editBuyingPrice').addEventListener('input', calculateEditTotal);

    // Filter inputs
    document.getElementById('filterItemName').addEventListener('keyup', applyFilters);
    document.getElementById('filterCategory').addEventListener('keyup', applyFilters);
    document.getElementById('filterVendor').addEventListener('keyup', applyFilters);

    // Clear filters button
    document.getElementById('clearFilters').addEventListener('click', clearAllFilters);

    // Modal close button
    document.querySelector('.close').addEventListener('click', closeEditModal);

    // Modal edit form submission
    document.getElementById('editForm').addEventListener('submit', saveEditedItem);

    // Pagination controls
    document.getElementById('itemsPerPage').addEventListener('change', changeItemsPerPage);
    document.getElementById('prevBtn').addEventListener('click', previousPage);
    document.getElementById('nextBtn').addEventListener('click', nextPage);

    updatePaginationControls();
});

// Calculate total price
function calculateTotal() {
    const units = parseFloat(document.getElementById('units').value) || 0;
    const buyingPrice = parseFloat(document.getElementById('buyingPrice').value) || 0;
    const totalPrice = units * buyingPrice;
    document.getElementById('totalPrice').value = totalPrice.toFixed(2);
}

// Calculate total price in edit modal
function calculateEditTotal() {
    const units = parseFloat(document.getElementById('editUnits').value) || 0;
    const buyingPrice = parseFloat(document.getElementById('editBuyingPrice').value) || 0;
    const totalPrice = units * buyingPrice;
    document.getElementById('editTotalPrice').value = totalPrice.toFixed(2);
}

// Add stock item
function addStockItem(e) {
    e.preventDefault();

    const newItem = {
        id: Date.now(),
        itemName: document.getElementById('itemName').value.trim(),
        category: document.getElementById('category').value.trim(),
        units: parseInt(document.getElementById('units').value),
        buyingPrice: parseFloat(document.getElementById('buyingPrice').value),
        totalPrice: parseFloat(document.getElementById('totalPrice').value),
        sellingPrice: parseFloat(document.getElementById('sellingPrice').value),
        vendor: document.getElementById('vendor').value.trim(),
        addedDate: new Date().toLocaleDateString('en-IN')
    };

    if (newItem.itemName && newItem.category && newItem.vendor && newItem.sellingPrice) {
        stockItems.push(newItem);
        filteredItems = stockItems;
        currentPage = 1;
        saveStockData();
        renderTable();
        updateSummary();
        document.getElementById('stockForm').reset();
        document.getElementById('totalPrice').value = '0.00';
        closeAddStockModal();
        showNotification('Stock item added successfully!');
    }
}

// Open add stock modal
function openAddStockModal() {
    document.getElementById('addStockModal').style.display = 'block';
    document.getElementById('stockForm').reset();
    document.getElementById('totalPrice').value = '0.00';
}

// Close add stock modal
function closeAddStockModal() {
    document.getElementById('addStockModal').style.display = 'none';
}

// Delete stock item
function deleteStockItem(id) {
    if (confirm('Are you sure you want to delete this item?')) {
        stockItems = stockItems.filter(item => item.id !== id);
        filteredItems = filteredItems.filter(item => item.id !== id);
        
        // Adjust current page if necessary
        const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
        if (currentPage > totalPages && totalPages > 0) {
            currentPage = totalPages;
        } else if (totalPages === 0) {
            currentPage = 1;
        }
        
        saveStockData();
        renderTable();
        updateSummary();
        showNotification('Stock item deleted successfully!');
    }
}

// Open edit modal
function openEditModal(id) {
    editingIndex = stockItems.findIndex(item => item.id === id);
    if (editingIndex !== -1) {
        const item = stockItems[editingIndex];
        document.getElementById('editItemName').value = item.itemName;
        document.getElementById('editCategory').value = item.category;
        document.getElementById('editUnits').value = item.units;
        document.getElementById('editBuyingPrice').value = item.buyingPrice;
        document.getElementById('editTotalPrice').value = item.totalPrice;
        document.getElementById('editSellingPrice').value = item.sellingPrice || '';
        document.getElementById('editVendor').value = item.vendor;
        document.getElementById('editModal').style.display = 'block';
    }
}

// Close edit modal
function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
    editingIndex = -1;
}

// Save edited item
function saveEditedItem(e) {
    e.preventDefault();

    if (editingIndex !== -1) {
        stockItems[editingIndex] = {
            ...stockItems[editingIndex],
            itemName: document.getElementById('editItemName').value.trim(),
            category: document.getElementById('editCategory').value.trim(),
            units: parseInt(document.getElementById('editUnits').value),
            sellingPrice: parseFloat(document.getElementById('editSellingPrice').value),
            buyingPrice: parseFloat(document.getElementById('editBuyingPrice').value),

            vendor: document.getElementById('editVendor').value.trim()
        };

        saveStockData();
        applyFilters(); // This will update filteredItems and call renderTable
        updateSummary();
        closeEditModal();
        showNotification('Stock item updated successfully!');
    }
}

// Render table
function renderTable() {
    const tableBody = document.getElementById('tableBody');
    const noDataMessage = document.getElementById('noDataMessage');

    tableBody.innerHTML = '';

    if (filteredItems.length === 0) {
        noDataMessage.style.display = 'block';
        document.querySelector('.pagination-controls').style.display = 'none';
    } else {
        noDataMessage.style.display = 'none';
        document.querySelector('.pagination-controls').style.display = 'flex';
        
        // Calculate pagination
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const paginatedItems = filteredItems.slice(startIndex, endIndex);

        // Render items for current page
        paginatedItems.forEach(item => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${escapeHtml(item.itemName)}</td>
                <td>${escapeHtml(item.category)}</td>
                <td>${item.units}</td>
                <td>₹${item.buyingPrice.toFixed(2)}</td>
                <td>₹${item.totalPrice.toFixed(2)}</td>
                <td>${escapeHtml(item.vendor)}</td>
                <td>${item.addedDate}</td>
                <td>
                    <div class="action-buttons-cell">
                        <button class="btn-edit" onclick="openEditModal(${item.id})">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn-delete" onclick="deleteStockItem(${item.id})">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </td>
            `;
            tableBody.appendChild(row);
        });
    }

    updatePaginationInfo();
    updatePaginationControls();
}

// Apply filters
function applyFilters() {
    const filterItemName = document.getElementById('filterItemName').value.toLowerCase();
    const filterCategory = document.getElementById('filterCategory').value.toLowerCase();
    const filterVendor = document.getElementById('filterVendor').value.toLowerCase();

    // Filter the stockItems array
    filteredItems = stockItems.filter(item => {
        const matchesItemName = item.itemName.toLowerCase().includes(filterItemName);
        const matchesCategory = item.category.toLowerCase().includes(filterCategory);
        const matchesVendor = item.vendor.toLowerCase().includes(filterVendor);
        
        return matchesItemName && matchesCategory && matchesVendor;
    });

    // Reset to first page when filters change
    currentPage = 1;
    renderTable();
}

// Clear all filters
function clearAllFilters() {
    document.getElementById('filterItemName').value = '';
    document.getElementById('filterCategory').value = '';
    document.getElementById('filterVendor').value = '';
    filteredItems = stockItems;
    currentPage = 1;
    renderTable();
}

// Update summary
function updateSummary() {
    const totalItems = stockItems.length;
    const totalUnits = stockItems.reduce((sum, item) => sum + item.units, 0);
    const totalInvestment = stockItems.reduce((sum, item) => sum + item.totalPrice, 0);
    const avgUnitCost = totalItems > 0 ? totalInvestment / totalUnits : 0;

    document.getElementById('totalItems').textContent = totalItems;
    document.getElementById('totalUnits').textContent = totalUnits;
    document.getElementById('totalInvestment').textContent = `₹${totalInvestment.toFixed(2)}`;
    document.getElementById('avgUnitCost').textContent = `₹${avgUnitCost.toFixed(2)}`;
}

// Save to localStorage
function saveStockData() {
    localStorage.setItem('stockItems', JSON.stringify(stockItems));
}

// Load from localStorage
function loadStockData() {
    const savedData = localStorage.getItem('stockItems');
    if (savedData) {
        stockItems = JSON.parse(savedData);
    }
}

// Show notification
function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background-color: #4caf50;
        color: white;
        padding: 15px 20px;
        border-radius: 4px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
        z-index: 2000;
        animation: slideIn 0.3s ease-out;
        font-weight: 500;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    // Add animation style
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
    `;
    document.head.appendChild(style);

    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out forwards';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// Close modal when clicking outside of it
window.addEventListener('click', (event) => {
    const addStockModal = document.getElementById('addStockModal');
    const editModal = document.getElementById('editModal');
    
    if (event.target === addStockModal) {
        closeAddStockModal();
    }
    if (event.target === editModal) {
        closeEditModal();
    }
});

// Pagination functions
function changeItemsPerPage(e) {
    itemsPerPage = parseInt(e.target.value);
    currentPage = 1;
    renderTable();
}

function previousPage() {
    if (currentPage > 1) {
        currentPage--;
        renderTable();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

function nextPage() {
    const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
    if (currentPage < totalPages) {
        currentPage++;
        renderTable();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

function goToPage(pageNumber) {
    const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
    if (pageNumber >= 1 && pageNumber <= totalPages) {
        currentPage = pageNumber;
        renderTable();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

function updatePaginationInfo() {
    const totalItems = filteredItems.length;
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
    const itemsShowing = totalItems > 0 ? endIndex - startIndex : 0;
    
    const paginationInfoEl = document.getElementById('paginationInfo');
    if (totalItems === 0) {
        paginationInfoEl.textContent = 'Showing 0 of 0 items';
    } else if (itemsShowing === 0) {
        paginationInfoEl.textContent = `Showing 0 of ${totalItems} items`;
    } else {
        paginationInfoEl.textContent = `Showing ${startIndex + 1} to ${endIndex} of ${totalItems} items`;
    }
}

function updatePaginationControls() {
    const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
    const pageNumbersContainer = document.getElementById('pageNumbers');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');

    pageNumbersContainer.innerHTML = '';

    if (totalPages === 0) {
        prevBtn.disabled = true;
        nextBtn.disabled = true;
        return;
    }

    // Disable/enable previous button
    prevBtn.disabled = currentPage === 1;

    // Disable/enable next button
    nextBtn.disabled = currentPage === totalPages;

    // Generate page numbers
    const maxPagesToShow = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxPagesToShow / 2));
    let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);

    if (endPage - startPage + 1 < maxPagesToShow) {
        startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }

    // Show first page and ellipsis if needed
    if (startPage > 1) {
        const pageBtn = document.createElement('button');
        pageBtn.className = 'page-number';
        pageBtn.textContent = '1';
        pageBtn.onclick = () => goToPage(1);
        pageNumbersContainer.appendChild(pageBtn);

        if (startPage > 2) {
            const ellipsis = document.createElement('span');
            ellipsis.className = 'page-ellipsis';
            ellipsis.textContent = '...';
            pageNumbersContainer.appendChild(ellipsis);
        }
    }

    // Show page numbers
    for (let i = startPage; i <= endPage; i++) {
        const pageBtn = document.createElement('button');
        pageBtn.className = 'page-number' + (i === currentPage ? ' active' : '');
        pageBtn.textContent = i;
        pageBtn.onclick = () => goToPage(i);
        pageNumbersContainer.appendChild(pageBtn);
    }

    // Show last page and ellipsis if needed
    if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
            const ellipsis = document.createElement('span');
            ellipsis.className = 'page-ellipsis';
            ellipsis.textContent = '...';
            pageNumbersContainer.appendChild(ellipsis);
        }

        const pageBtn = document.createElement('button');
        pageBtn.className = 'page-number';
        pageBtn.textContent = totalPages;
        pageBtn.onclick = () => goToPage(totalPages);
        pageNumbersContainer.appendChild(pageBtn);
    }
}
