window.editingActivityId = null;

function loadActivities() {
    if (!window.currentTripData) return;
    
    var activities = JSON.parse(localStorage.getItem('activities') || '[]').filter(function(a) { return a.trip_id == window.currentTripData.id; });
    activities.sort(function(a, b) {
        if (a.activity_date !== b.activity_date) return a.activity_date.localeCompare(b.activity_date);
        if (a.sort_order != b.sort_order) return a.sort_order - b.sort_order;
        return a.time.localeCompare(b.time);
    });

    var container = document.getElementById('routeList');
    container.innerHTML = '';
    var totalSpent = 0; var htmlStr = ''; var lastDate = ''; var daySpent = 0;

    for (var i = 0; i < activities.length; i++) {
        var act = activities[i];
        totalSpent += parseFloat(act.cost);
        if (act.activity_date !== lastDate) {
            if (lastDate !== '') htmlStr += '<p style="font-weight:bold; margin-bottom:15px; color:#2980b9;">Расход за день: ' + daySpent + ' ₽</p></div>'; 
            var d = new Date(act.activity_date);
            htmlStr += '<div class="day-group"><h4>' + d.toLocaleDateString('ru-RU') + '</h4>';
            lastDate = act.activity_date; daySpent = 0; 
        }
        daySpent += parseFloat(act.cost);
        htmlStr += '<div class="activity-card"><div class="activity-info">';
        htmlStr += '<strong>' + act.time.substring(0,5) + ' — ' + act.title + '</strong>';
        htmlStr += '<span>' + (act.address ? act.address : 'Без адреса') + '</span>';
        htmlStr += '<span>Стоимость: ' + act.cost + ' ₽</span></div>';
        htmlStr += '<div class="activity-actions">';
        htmlStr += '<button onclick="editActivity(' + act.id + ')">✏️</button>';
        htmlStr += '<button onclick="moveActivity(' + act.id + ', \'up\')">↑</button>';
        htmlStr += '<button onclick="moveActivity(' + act.id + ', \'down\')">↓</button>';
        htmlStr += '<button onclick="deleteActivity(' + act.id + ')">❌</button></div></div>';
    }
    if (lastDate !== '') htmlStr += '<p style="font-weight:bold; margin-bottom:15px; color:#2980b9;">Расход за день: ' + daySpent + ' ₽</p></div>';
    container.innerHTML = htmlStr;

    var budget = parseFloat(window.currentTripData.budget);
    var diff = budget - totalSpent;
    document.getElementById('tripBudget').innerText = budget;
    document.getElementById('tripSpent').innerText = totalSpent;
    var statusEl = document.getElementById('budgetStatus');
    if (diff >= 0) { statusEl.innerText = 'Остаток бюджета: ' + diff + ' ₽'; statusEl.className = 'ok'; } 
    else { statusEl.innerText = 'Превышение на ' + Math.abs(diff) + ' ₽!'; statusEl.className = 'over'; }
}

document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('activityForm').addEventListener('submit', function(e) {
        e.preventDefault();
        var aDate = document.getElementById('aDate').value;
        if (aDate < window.currentTripData.start_date || aDate > window.currentTripData.end_date) return alert('Дата вне диапазона поездки!');

        var allActs = JSON.parse(localStorage.getItem('activities') || '[]');
        var data = {
            trip_id: window.currentTripData.id,
            activity_date: aDate,
            time: document.getElementById('aTime').value,
            title: document.getElementById('aTitle').value,
            address: document.getElementById('aAddress').value,
            cost: document.getElementById('aCost').value
        };

        if (window.editingActivityId) {
            for (var i = 0; i < allActs.length; i++) {
                if (allActs[i].id == window.editingActivityId) { allActs[i] = Object.assign(allActs[i], data); break; }
            }
        } else {
            data.id = Date.now();
            data.sort_order = allActs.length;
            allActs.push(data);
        }
        localStorage.setItem('activities', JSON.stringify(allActs));
        closeModal('activityModal'); document.getElementById('activityForm').reset();
        window.editingActivityId = null; loadActivities();
    });
});

function editActivity(id) {
    var allActs = JSON.parse(localStorage.getItem('activities') || '[]');
    var act = allActs.find(function(a) { return a.id == id; });
    if (act) {
        window.editingActivityId = act.id;
        document.getElementById('aDate').value = act.activity_date;
        document.getElementById('aTime').value = act.time;
        document.getElementById('aTitle').value = act.title;
        document.getElementById('aAddress').value = act.address;
        document.getElementById('aCost').value = act.cost;
        openModal('activityModal');
    }
}

function deleteActivity(id) {
    if (!confirm('Удалить?')) return;
    var allActs = JSON.parse(localStorage.getItem('activities') || '[]').filter(function(a) { return a.id != id; });
    localStorage.setItem('activities', JSON.stringify(allActs));
    loadActivities();
}

function moveActivity(id, direction) {
    var allActs = JSON.parse(localStorage.getItem('activities') || '[]');
    var tripActs = allActs.filter(function(a) { return a.trip_id == window.currentTripData.id; });
    tripActs.sort(function(a, b) { return a.sort_order - b.sort_order || a.time.localeCompare(b.time); });
    
    var idx = tripActs.findIndex(function(a) { return a.id == id; });
    var target = direction === 'up' ? idx - 1 : idx + 1;
    if (target < 0 || target >= tripActs.length) return;
    
    var temp = tripActs[idx].sort_order;
    tripActs[idx].sort_order = tripActs[target].sort_order;
    tripActs[target].sort_order = temp;

    localStorage.setItem('activities', JSON.stringify(allActs));
    loadActivities();
}