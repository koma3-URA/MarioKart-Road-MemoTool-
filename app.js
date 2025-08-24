document.addEventListener('DOMContentLoaded', () => {
    // --- DOM要素の取得 ---
    const newStartPointInput = document.getElementById('new-start-point-input');
    const addStartPointBtn = document.getElementById('add-start-point-btn');
    const manageStartPointSelect = document.getElementById('manage-start-point-select');
    const endPointManagementArea = document.getElementById('end-point-management-area');
    const newEndPointInput = document.getElementById('new-end-point-input');
    const addEndPointBtn = document.getElementById('add-end-point-btn');
    const currentEndPointsList = document.getElementById('current-end-points-list');
    const startPointSelect = document.getElementById('start-point-select');
    const endPointSelect = document.getElementById('end-point-select');
    const contentArea = document.getElementById('content-area');
    const memoInput = document.getElementById('memo-input');
    const kino3Check = document.getElementById('kino3-check');
    const kino3starCheck = document.getElementById('kino3star-check');
    const maebariCheck = document.getElementById('maebari-check');
    const dakaiCheck = document.getElementById('dakai-check');
    const imageInput = document.getElementById('image-input');
    const videoInput = document.getElementById('video-input');
    const imagePreviewContainer = document.getElementById('image-preview-container');
    const videoPreviewContainer = document.getElementById('video-preview-container');
    const saveTripBtn = document.getElementById('save-trip-btn');
    const tripsList = document.getElementById('trips-list');
    const searchInput = document.getElementById('search-input');

    // --- アプリケーションの状態 ---
    let courseData = {};
    let trips = [];
    let selectedImages = [];
    let selectedVideos = [];
    let editingTripId = null; // 編集中のメモのID

    // --- データ永続化 ---
    function saveData() {
        localStorage.setItem('courseData', JSON.stringify(courseData));
        localStorage.setItem('trips', JSON.stringify(trips));
    }

    function loadData() {
        const savedCourseData = localStorage.getItem('courseData');
        if (savedCourseData) courseData = JSON.parse(savedCourseData);
        const savedTrips = localStorage.getItem('trips');
        if (savedTrips) trips = JSON.parse(savedTrips);
        updateStartPointDropdowns();
        renderTrips();
    }

    // --- コース管理 (変更なし) ---
    function addStartPoint() {
        const name = newStartPointInput.value.trim();
        if (name && !courseData.hasOwnProperty(name)) {
            courseData[name] = [];
            newStartPointInput.value = '';
            saveData();
            updateStartPointDropdowns();
        } else if (courseData.hasOwnProperty(name)) {
            alert('この始点は既に追加されています。');
        }
    }
    function addEndPoint() {
        const selectedStart = manageStartPointSelect.value;
        const name = newEndPointInput.value.trim();
        if (selectedStart && name && !courseData[selectedStart].includes(name)) {
            courseData[selectedStart].push(name);
            newEndPointInput.value = '';
            saveData();
            renderCurrentEndPoints(selectedStart);
        }
    }
    function deleteEndPoint(startPoint, endPoint) {
        courseData[startPoint] = courseData[startPoint].filter(item => item !== endPoint);
        saveData();
        renderCurrentEndPoints(startPoint);
    }
    function updateStartPointDropdowns() {
        const startPoints = Object.keys(courseData);
        [startPointSelect, manageStartPointSelect].forEach(select => {
            const currentValue = select.value;
            select.innerHTML = '<option value="">選択してください</option>';
            startPoints.forEach(name => select.add(new Option(name, name)));
            select.value = currentValue;
        });
    }
    function handleManageSelectChange() {
        const selectedStart = manageStartPointSelect.value;
        if (selectedStart) {
            endPointManagementArea.style.display = 'block';
            renderCurrentEndPoints(selectedStart);
        } else {
            endPointManagementArea.style.display = 'none';
        }
    }
    function renderCurrentEndPoints(startPoint) {
        currentEndPointsList.innerHTML = '';
        if (!courseData[startPoint]) return;
        courseData[startPoint].forEach(endPoint => {
            const li = document.createElement('li');
            li.style.cssText = 'display: flex; justify-content: space-between; align-items: center; padding: 8px; border-bottom: 1px solid var(--border-color);';
            const span = document.createElement('span');
            span.textContent = endPoint;
            li.appendChild(span);
            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = '削除';
            deleteBtn.style.cssText = 'background-color: #c94040; font-size: 12px; padding: 4px 8px;';
            deleteBtn.onclick = () => deleteEndPoint(startPoint, endPoint);
            li.appendChild(deleteBtn);
            currentEndPointsList.appendChild(li);
        });
    }

    // --- コース選択 (変更なし) ---
    function handleStartPointSelectChange() {
        const selectedStart = startPointSelect.value;
        updateEndPointDropdown(selectedStart);
        checkSelections();
    }
    function updateEndPointDropdown(startPoint) {
        endPointSelect.innerHTML = '';
        if (startPoint && courseData[startPoint]) {
            endPointSelect.disabled = false;
            endPointSelect.add(new Option('選択してください', ''));
            courseData[startPoint].forEach(name => endPointSelect.add(new Option(name, name)));
        } else {
            endPointSelect.disabled = true;
            endPointSelect.add(new Option('始点を先に選択', ''));
        }
    }
    function checkSelections() {
        if (startPointSelect.value && endPointSelect.value) {
            contentArea.style.display = 'block';
        } else {
            contentArea.style.display = 'none';
        }
    }

    // --- メディア処理 (変更なし) ---
    imageInput.addEventListener('change', (e) => {
        imagePreviewContainer.innerHTML = '';
        selectedImages = [];
        const files = Array.from(e.target.files);
        files.forEach(file => {
            const reader = new FileReader();
            reader.onload = (event) => {
                selectedImages.push(event.target.result);
                const img = document.createElement('img');
                img.src = event.target.result;
                imagePreviewContainer.appendChild(img);
            }
            reader.readAsDataURL(file);
        });
    });
    videoInput.addEventListener('change', (e) => {
        videoPreviewContainer.innerHTML = '';
        selectedVideos = [];
        const files = Array.from(e.target.files);
        files.forEach(file => {
            const url = URL.createObjectURL(file);
            selectedVideos.push(url);
            const video = document.createElement('video');
            video.src = url;
            video.controls = true;
            videoPreviewContainer.appendChild(video);
        });
    });

    // --- メモの編集開始 ---
    function startEditing(tripId) {
        const trip = trips.find(t => t.id === tripId);
        if (!trip) return;

        editingTripId = tripId;

        // フォームにデータを読み込む
        startPointSelect.value = trip.start;
        updateEndPointDropdown(trip.start);
        endPointSelect.value = trip.end;
        memoInput.value = trip.memo;
        kino3Check.checked = trip.kino3;
        kino3starCheck.checked = trip.kino3star;
        maebariCheck.checked = trip.maebari;
        dakaiCheck.checked = trip.dakai;

        // メディアは再アップロードを促す
        resetMediaInputs();

        saveTripBtn.textContent = '変更を保存';
        contentArea.style.display = 'block';
        window.scrollTo({ top: contentArea.offsetTop - 20, behavior: 'smooth' });
    }

    // --- メモ保存と描画 (編集機能対応) ---
    function saveTrip() {
        const start = startPointSelect.value;
        const end = endPointSelect.value;
        if (!start || !end) {
            alert('始点と終点を選択してください。');
            return;
        }

        if (editingTripId) {
            // 更新モード
            const tripIndex = trips.findIndex(t => t.id === editingTripId);
            if (tripIndex > -1) {
                const originalTrip = trips[tripIndex];
                trips[tripIndex] = {
                    ...originalTrip,
                    start, end,
                    memo: memoInput.value,
                    // 新しいメディアが選択されていれば更新、なければ元のを維持
                    images: selectedImages.length > 0 ? selectedImages : originalTrip.images,
                    videos: selectedVideos.length > 0 ? selectedVideos : originalTrip.videos,
                    kino3: kino3Check.checked,
                    kino3star: kino3starCheck.checked,
                    maebari: maebariCheck.checked,
                    dakai: dakaiCheck.checked,
                };
            }
        } else {
            // 新規作成モード
            const newTrip = {
                id: Date.now(), start, end,
                memo: memoInput.value,
                images: selectedImages,
                videos: selectedVideos,
                kino3: kino3Check.checked,
                kino3star: kino3starCheck.checked,
                maebari: maebariCheck.checked,
                dakai: dakaiCheck.checked
            };
            trips.push(newTrip);
        }

        saveData();
        renderTrips();
        resetContentArea();
    }
    
    function resetMediaInputs() {
        imageInput.value = '';
        videoInput.value = '';
        imagePreviewContainer.innerHTML = '';
        videoPreviewContainer.innerHTML = '';
        selectedImages = [];
        selectedVideos = [];
    }

    function resetContentArea() {
        startPointSelect.value = '';
        endPointSelect.value = '';
        memoInput.value = '';
        kino3Check.checked = false;
        kino3starCheck.checked = false;
        maebariCheck.checked = false;
        dakaiCheck.checked = false;
        resetMediaInputs();
        
        editingTripId = null;
        saveTripBtn.textContent = 'この内容で保存';
        contentArea.style.display = 'none';
    }

    function deleteTrip(tripId) {
        if (confirm('このメモを本当に削除しますか？')) {
            trips = trips.filter(trip => trip.id !== tripId);
            saveData();
            renderTrips();
        }
    }

    function renderTrips() {
        const searchTerm = searchInput.value.toLowerCase();
        const filteredTrips = trips.filter(trip => 
            trip.start.toLowerCase().includes(searchTerm) ||
            trip.end.toLowerCase().includes(searchTerm) ||
            trip.memo.toLowerCase().includes(searchTerm)
        );

        tripsList.innerHTML = '';
        filteredTrips.forEach(trip => {
            const tripCard = document.createElement('div');
            tripCard.className = 'trip-card';

            // --- メインコンテンツ ---
            const mainContent = document.createElement('div');
            let contentHTML = `<h3>${trip.start} → ${trip.end}</h3>`;
            if (trip.memo) contentHTML += `<p>${trip.memo.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>`;
            const tags = [];
            if (trip.kino3) tags.push('<span class="trip-tag">キノ3</span>');
            if (trip.kino3star) tags.push('<span class="trip-tag">キノ3スター</span>');
            if (trip.maebari) tags.push('<span class="trip-tag">前貼り</span>');
            if (trip.dakai) tags.push('<span class="trip-tag">打開強め</span>');
            if (tags.length > 0) contentHTML += `<div class="trip-tags">${tags.join('')}</div>`;
            mainContent.innerHTML = contentHTML;

            // --- メディアコンテナ（折りたたみ） ---
            const mediaContainer = document.createElement('div');
            mediaContainer.className = 'media-container';
            const hasMedia = (trip.images && trip.images.length > 0) || (trip.videos && trip.videos.length > 0);
            if (hasMedia) {
                const mediaGrid = document.createElement('div');
                mediaGrid.className = 'media-grid';
                if (trip.images) trip.images.forEach(src => {
                    const img = document.createElement('img');
                    img.src = src;
                    mediaGrid.appendChild(img);
                });
                if (trip.videos) mediaGrid.innerHTML += `<p><em>動画は再読み込み後に表示できません。</em></p>`;
                mediaContainer.appendChild(mediaGrid);
            }

            // --- アクションボタン ---
            const actions = document.createElement('div');
            actions.className = 'trip-card-actions';
            
            const editBtn = document.createElement('button');
            editBtn.textContent = '編集';
            editBtn.className = 'btn';
            editBtn.onclick = () => startEditing(trip.id);

            const toggleMediaBtn = document.createElement('button');
            toggleMediaBtn.textContent = '詳細を表示';
            toggleMediaBtn.className = 'btn';
            toggleMediaBtn.style.display = hasMedia ? 'block' : 'none';
            toggleMediaBtn.onclick = () => {
                const isHidden = mediaContainer.style.display === 'none';
                mediaContainer.style.display = isHidden ? 'block' : 'none';
                toggleMediaBtn.textContent = isHidden ? '詳細を隠す' : '詳細を表示';
            };

            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = '削除';
            deleteBtn.className = 'trip-card-delete-btn';
            deleteBtn.onclick = () => deleteTrip(trip.id);

            actions.appendChild(editBtn);
            actions.appendChild(toggleMediaBtn);

            // --- カードの組み立て ---
            tripCard.appendChild(mainContent);
            tripCard.appendChild(mediaContainer);
            tripCard.appendChild(actions);
            tripCard.appendChild(deleteBtn); // 削除ボタンは右上に配置

            tripsList.appendChild(tripCard);
        });
    }

    // --- イベントリスナーの設定 ---
    addStartPointBtn.addEventListener('click', addStartPoint);
    manageStartPointSelect.addEventListener('change', handleManageSelectChange);
    addEndPointBtn.addEventListener('click', addEndPoint);
    startPointSelect.addEventListener('change', handleStartPointSelectChange);
    endPointSelect.addEventListener('change', checkSelections);
    saveTripBtn.addEventListener('click', saveTrip);
    searchInput.addEventListener('input', renderTrips);

    // --- 初期化 ---
    loadData();
});