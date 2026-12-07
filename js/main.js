window.openModal = function(id) { document.getElementById(id).style.display = 'flex'; };
window.closeModal = function(id) { document.getElementById(id).style.display = 'none'; };
window.switchTab = function(tab) {
    document.getElementById('section-route').style.display = tab === 'route' ? 'block' : 'none';
    document.getElementById('section-packing').style.display = tab === 'packing' ? 'block' : 'none';
    document.getElementById('tab-route').className = tab === 'route' ? 'active' : '';
    document.getElementById('tab-packing').className = tab === 'packing' ? 'active' : '';
};