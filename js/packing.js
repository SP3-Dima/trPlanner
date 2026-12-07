function loadPacking() {
    if (!window.currentTripData) return;
    var items = JSON.parse(localStorage.getItem('packing') || '[]').filter(function(p) { return p.trip_id == window.currentTripData.id; });
    
    var list = document.getElementById('packingList');
    list.innerHTML = '';
    var packedCount = 0;

    for (var i = 0; i < items.length; i++) {
        var item = items[i];
        if (item.is_packed == 1) packedCount++;
        var li = document.createElement('li');
        if (item.is_packed == 1) li.className = 'packed';
        var checked = item.is_packed == 1 ? 'checked' : '';
        li.innerHTML = '<label><input type="checkbox" ' + checked + ' onchange="togglePacking(' + item.id + ', this.checked)"> ' + item.item_name + '</label>' +
            '<button onclick="deletePacking(' + item.id + ')" style="background:none; border:none; cursor:pointer;">❌</button>';
        list.appendChild(li);
    }
    document.getElementById('packingCounter').innerText = '(Собрано: ' + packedCount + ' из ' + items.length + ')';
}

document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('btnAddPacking').addEventListener('click', function() {
        var input = document.getElementById('packingItemInput');
        if (!input.value.trim() || !window.currentTripData) return;
        var allItems = JSON.parse(localStorage.getItem('packing') || '[]');
        allItems.push({ id: Date.now(), trip_id: window.currentTripData.id, item_name: input.value.trim(), is_packed: 0 });
        localStorage.setItem('packing', JSON.stringify(allItems));
        input.value = ''; loadPacking();
    });
});

function togglePacking(id, isPacked) {
    var allItems = JSON.parse(localStorage.getItem('packing') || '[]');
    for (var i = 0; i < allItems.length; i++) {
        if (allItems[i].id == id) { allItems[i].is_packed = isPacked ? 1 : 0; break; }
    }
    localStorage.setItem('packing', JSON.stringify(allItems));
    loadPacking();
}

function deletePacking(id) {
    var allItems = JSON.parse(localStorage.getItem('packing') || '[]').filter(function(p) { return p.id != id; });
    localStorage.setItem('packing', JSON.stringify(allItems));
    loadPacking();
}