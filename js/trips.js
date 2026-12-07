window.currentTripData = null;
window.editingTripId = null;

function loadTrips() {
    var search = document.getElementById('searchInput').value.toLowerCase();
    var filter = document.getElementById('filterSelect').value;
    var allTrips = JSON.parse(localStorage.getItem('trips') || '[]');
    var today = new Date().toISOString().split('T')[0];

    var trips = allTrips.filter(function(t) {
        if (!t.title.toLowerCase().includes(search)) return false;
        if (filter === 'upcoming' && t.end_date < today) return false;
        if (filter === 'past' && t.end_date >= today) return false;
        return true;
    });

    trips.sort(function(a, b) { return a.start_date.localeCompare(b.start_date); });

    var list = document.getElementById('tripList');
    list.innerHTML = '';
    for (var i = 0; i < trips.length; i++) {
        var li = document.createElement('li');
        li.innerText = trips[i].title + ' (' + trips[i].destination + ')';
        li.onclick = (function(id) { return function() { selectTrip(id); }; })(trips[i].id);
        if (window.currentTripData && window.currentTripData.id == trips[i].id) li.className = 'active';
        list.appendChild(li);
    }
}

function selectTrip(id) {
    var allTrips = JSON.parse(localStorage.getItem('trips') || '[]');
    var trip = allTrips.find(function(t) { return t.id == id; });
    if (!trip) return;

    window.currentTripData = trip;
    document.getElementById('mainContent').style.display = 'block';
    document.getElementById('tripTitle').innerText = trip.title + ' — ' + trip.destination;
    document.getElementById('aDate').min = trip.start_date;
    document.getElementById('aDate').max = trip.end_date;
    document.getElementById('aDate').value = trip.start_date;

    loadTrips(); 
    if (typeof loadActivities === 'function') loadActivities();
    if (typeof loadPacking === 'function') loadPacking();
}

document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('searchInput').addEventListener('input', loadTrips);
    document.getElementById('filterSelect').addEventListener('change', loadTrips);
    document.getElementById('tStart').addEventListener('change', function() { document.getElementById('tEnd').min = this.value; });

    document.getElementById('tripForm').addEventListener('submit', function(e) {
        e.preventDefault();
        var tStart = document.getElementById('tStart').value;
        var tEnd = document.getElementById('tEnd').value;
        if (tEnd < tStart) return alert('Дата окончания не может быть раньше начала!');

        var allTrips = JSON.parse(localStorage.getItem('trips') || '[]');
        var data = {
            title: document.getElementById('tTitle').value,
            destination: document.getElementById('tDestination').value,
            start_date: tStart,
            end_date: tEnd,
            budget: document.getElementById('tBudget').value
        };

        if (window.editingTripId) {
            for (var i = 0; i < allTrips.length; i++) {
                if (allTrips[i].id == window.editingTripId) { allTrips[i] = Object.assign(allTrips[i], data); break; }
            }
        } else {
            data.id = Date.now();
            allTrips.push(data);
        }

        localStorage.setItem('trips', JSON.stringify(allTrips));
        closeModal('tripModal');
        document.getElementById('tripForm').reset();
        window.editingTripId = null;
        loadTrips();
        if (window.currentTripData) selectTrip(window.currentTripData.id);
    });

    document.getElementById('btnEditTrip').addEventListener('click', function() {
        if (!window.currentTripData) return;
        window.editingTripId = window.currentTripData.id;
        document.getElementById('tTitle').value = window.currentTripData.title;
        document.getElementById('tDestination').value = window.currentTripData.destination;
        document.getElementById('tStart').value = window.currentTripData.start_date;
        document.getElementById('tEnd').value = window.currentTripData.end_date;
        document.getElementById('tBudget').value = window.currentTripData.budget;
        openModal('tripModal');
    });

    document.getElementById('btnDeleteTrip').addEventListener('click', function() {
        if (!confirm('Удалить поездку и все её данные?')) return;
        var allTrips = JSON.parse(localStorage.getItem('trips') || '[]').filter(function(t) { return t.id != window.currentTripData.id; });
        localStorage.setItem('trips', JSON.stringify(allTrips));
        
        var allActs = JSON.parse(localStorage.getItem('activities') || '[]').filter(function(a) { return a.trip_id != window.currentTripData.id; });
        localStorage.setItem('activities', JSON.stringify(allActs));
        
        var allPacks = JSON.parse(localStorage.getItem('packing') || '[]').filter(function(p) { return p.trip_id != window.currentTripData.id; });
        localStorage.setItem('packing', JSON.stringify(allPacks));

        window.currentTripData = null;
        document.getElementById('mainContent').style.display = 'none';
        loadTrips();
    });

    loadTrips();
});