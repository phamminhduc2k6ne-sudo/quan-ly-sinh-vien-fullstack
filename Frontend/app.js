// ================= CẤU HÌNH API =================
// Chú ý: Đảm bảo cổng 5233 khớp với PowerShell của bạn
const API_URL_SV = 'http://localhost:5233/api/SinhVien'; 
const API_URL_MH = 'http://localhost:5233/api/MonHoc'; 
const API_URL_DIEM = 'http://localhost:5233/api/Diem'; 
let diemData = [];
let currentDiemPage = 1;

const itemsPerPage = 5; // Số dòng trên 1 trang

// Biến toàn cục lưu trữ dữ liệu
let sinhVienData = [];
let monHocData = [];
let currentSVPage = 1;
let currentMHPage = 1;

// ================= TIỆN ÍCH CHUNG =================

// Hàm hiển thị thông báo đẹp (SweetAlert2)
function showToast(message, isSuccess = true) {
    Swal.fire({
        icon: isSuccess ? 'success' : 'error',
        title: isSuccess ? 'Thành công!' : 'Cảnh báo!',
        text: message,
        width: '400px',
        background: 'rgba(255, 255, 255, 0.95)',
        color: '#333',
        backdrop: 'rgba(0,0,0,0.4)',
        confirmButtonColor: '#2575fc',
        timer: isSuccess ? 2500 : undefined
    });
}

// Chuyển Tab Menu
function switchTab(tabId, element) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active-tab'));
    document.querySelectorAll('.sidebar li').forEach(item => item.classList.remove('active'));
    document.getElementById(tabId).classList.add('active-tab');
    element.classList.add('active');
}

// ================= QUẢN LÝ SINH VIÊN =================

async function loadSinhViens() {
    try {
        const response = await fetch(API_URL_SV);
        sinhVienData = await response.json();
        
        // Kiểm tra an toàn trước khi in ra HTML để tránh lỗi null
        const totalSvEl = document.getElementById('total-sv');
        if (totalSvEl) totalSvEl.innerText = sinhVienData.length;
        
        handleSearchSV(); 
    } catch (error) { 
        console.error("Lỗi tải sinh viên:", error);
        showToast("Lỗi tải dữ liệu Sinh viên!", false); 
    }
}

function handleSearchSV() {
    const searchEl = document.getElementById('search-sv');
    const keyword = searchEl ? searchEl.value.toLowerCase() : '';
    
    const filteredData = sinhVienData.filter(sv => 
        sv.hoTen.toLowerCase().includes(keyword) || sv.maSV.toLowerCase().includes(keyword)
    );
    
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    if (currentSVPage > totalPages && totalPages > 0) currentSVPage = totalPages;
    if (totalPages === 0) currentSVPage = 1;

    renderSinhViens(filteredData);
    renderPagination(filteredData.length, 'pagination-sv', currentSVPage, (newPage) => {
        currentSVPage = newPage;
        handleSearchSV();
    });
}

function renderSinhViens(data) {
    const tbody = document.getElementById('tbody-sinhvien');
    if (!tbody) return;
    tbody.innerHTML = '';
    
    const start = (currentSVPage - 1) * itemsPerPage;
    const paginatedData = data.slice(start, start + itemsPerPage);

    paginatedData.forEach(sv => {
        const ngaySinh = new Date(sv.ngaySinh).toLocaleDateString('vi-VN');
        tbody.innerHTML += `
            <tr>
                <td>${sv.id}</td><td>${sv.maSV}</td><td>${sv.hoTen}</td><td>${ngaySinh}</td><td>${sv.lop}</td>
                <td>
                    <button class="glass-btn" style="padding: 5px 10px; font-size: 0.8rem" onclick="editSinhVien(${sv.id})">Sửa</button>
                    <button class="glass-btn" style="padding: 5px 10px; font-size: 0.8rem; background: rgba(255,0,0,0.3)" onclick="deleteSinhVien(${sv.id})">Xóa</button>
                </td>
            </tr>`;
    });
}

async function saveSinhVien() {
    const id = document.getElementById('sv-id').value;
    const sinhVien = {
        maSV: document.getElementById('sv-ma').value, 
        hoTen: document.getElementById('sv-ten').value,
        ngaySinh: document.getElementById('sv-ngay').value, 
        lop: document.getElementById('sv-lop').value
    };
    
    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_URL_SV}/${id}` : API_URL_SV;
    if (id) sinhVien.id = parseInt(id);

    try {
        await fetch(url, { method: method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(sinhVien) });
        showToast(id ? "Cập nhật sinh viên thành công!" : "Thêm mới sinh viên thành công!");
        closeModal();
        loadSinhViens();
    } catch (error) { showToast("Lỗi khi lưu dữ liệu sinh viên!", false); }
}

async function deleteSinhVien(id) {
    Swal.fire({
        title: 'Bạn có chắc chắn?',
        text: "Hành động này sẽ không thể hoàn tác!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ff4d4d',
        cancelButtonColor: '#888',
        confirmButtonText: 'Đồng ý xóa',
        cancelButtonText: 'Hủy'
    }).then(async (result) => {
        if (result.isConfirmed) {
            try {
                await fetch(`${API_URL_SV}/${id}`, { method: 'DELETE' });
                showToast("Đã xóa sinh viên!");
                loadSinhViens(); 
            } catch (error) { showToast("Không thể xóa!", false); }
        }
    });
}

async function editSinhVien(id) {
    const sv = sinhVienData.find(x => x.id === id);
    if (!sv) return;
    document.getElementById('modal-title').innerText = 'Cập nhật Sinh Viên';
    document.getElementById('sv-id').value = sv.id;
    document.getElementById('sv-ma').value = sv.maSV;
    document.getElementById('sv-ten').value = sv.hoTen;
    document.getElementById('sv-ngay').value = sv.ngaySinh.split('T')[0];
    document.getElementById('sv-lop').value = sv.lop;
    document.getElementById('modal-sinhvien').style.display = 'flex';
}

function openModal() {
    document.getElementById('modal-sinhvien').style.display = 'flex';
    document.getElementById('modal-title').innerText = 'Thêm Sinh Viên';
    ['sv-id', 'sv-ma', 'sv-ten', 'sv-ngay', 'sv-lop'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
}
function closeModal() { document.getElementById('modal-sinhvien').style.display = 'none'; }


// ================= QUẢN LÝ MÔN HỌC =================

async function loadMonHocs() {
    try {
        const response = await fetch(API_URL_MH);
        monHocData = await response.json();
        
        // Kiểm tra an toàn trước khi in ra HTML
        const totalMhEl = document.getElementById('total-mh');
        if (totalMhEl) totalMhEl.innerText = monHocData.length;
        
        handleSearchMH();
    } catch (error) { 
        console.error("Lỗi tải môn học:", error);
        showToast("Lỗi tải môn học!", false); 
    }
}

function handleSearchMH() {
    const searchEl = document.getElementById('search-mh');
    const keyword = searchEl ? searchEl.value.toLowerCase() : '';
    
    const filteredData = monHocData.filter(mh => 
        mh.tenMon.toLowerCase().includes(keyword) || mh.maMon.toLowerCase().includes(keyword)
    );
    
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    if (currentMHPage > totalPages && totalPages > 0) currentMHPage = totalPages;
    if (totalPages === 0) currentMHPage = 1;

    renderMonHocs(filteredData);
    renderPagination(filteredData.length, 'pagination-mh', currentMHPage, (newPage) => {
        currentMHPage = newPage;
        handleSearchMH();
    });
}

function renderMonHocs(data) {
    const tbody = document.getElementById('tbody-monhoc');
    if (!tbody) return;
    tbody.innerHTML = '';
    
    const start = (currentMHPage - 1) * itemsPerPage;
    const paginatedData = data.slice(start, start + itemsPerPage);

    paginatedData.forEach(mh => {
        tbody.innerHTML += `
            <tr>
                <td>${mh.id}</td><td>${mh.maMon}</td><td>${mh.tenMon}</td><td>${mh.soTinChi}</td>
                <td>
                    <button class="glass-btn" style="padding: 5px 10px; font-size: 0.8rem" onclick="editMonHoc(${mh.id})">Sửa</button>
                    <button class="glass-btn" style="padding: 5px 10px; font-size: 0.8rem; background: rgba(255,0,0,0.3)" onclick="deleteMonHoc(${mh.id})">Xóa</button>
                </td>
            </tr>`;
    });
}

async function saveMonHoc() {
    const id = document.getElementById('mh-id').value;
    const monHoc = {
        maMon: document.getElementById('mh-ma').value,
        tenMon: document.getElementById('mh-ten').value,
        soTinChi: parseInt(document.getElementById('mh-tinchi').value)
    };
    
    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_URL_MH}/${id}` : API_URL_MH;
    if (id) monHoc.id = parseInt(id);

    try {
        await fetch(url, { method: method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(monHoc) });
        showToast(id ? "Cập nhật môn học thành công!" : "Thêm mới môn học thành công!");
        closeModalMonHoc();
        loadMonHocs();
    } catch (error) { showToast("Lỗi lưu môn học!", false); }
}

async function deleteMonHoc(id) {
    Swal.fire({
        title: 'Xóa môn học này?',
        text: "Dữ liệu sẽ bị xóa vĩnh viễn!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ff4d4d',
        cancelButtonColor: '#888',
        confirmButtonText: 'Đồng ý',
        cancelButtonText: 'Hủy'
    }).then(async (result) => {
        if (result.isConfirmed) {
            try {
                await fetch(`${API_URL_MH}/${id}`, { method: 'DELETE' });
                showToast("Đã xóa môn học!");
                loadMonHocs(); 
            } catch (error) { showToast("Lỗi khi xóa!", false); }
        }
    });
}

async function editMonHoc(id) {
    const mh = monHocData.find(x => x.id === id);
    if (!mh) return;
    document.getElementById('modal-title-mh').innerText = 'Cập nhật Môn Học';
    document.getElementById('mh-id').value = mh.id;
    document.getElementById('mh-ma').value = mh.maMon;
    document.getElementById('mh-ten').value = mh.tenMon;
    document.getElementById('mh-tinchi').value = mh.soTinChi;
    document.getElementById('modal-monhoc').style.display = 'flex';
}

function openModalMonHoc() {
    document.getElementById('modal-monhoc').style.display = 'flex';
    document.getElementById('modal-title-mh').innerText = 'Thêm Môn Học';
    ['mh-id', 'mh-ma', 'mh-ten', 'mh-tinchi'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
}
function closeModalMonHoc() { document.getElementById('modal-monhoc').style.display = 'none'; }
// ================= QUẢN LÝ ĐIỂM =================

async function loadDiems() {
    try {
        const response = await fetch(API_URL_DIEM);
        diemData = await response.json();
        handleSearchDiem();
    } catch (error) { 
        console.error("Lỗi tải điểm:", error);
        showToast("Lỗi tải dữ liệu Điểm!", false); 
    }
}

function handleSearchDiem() {
    const searchEl = document.getElementById('search-diem');
    const keyword = searchEl ? searchEl.value.toLowerCase() : '';
    
    const filteredData = diemData.filter(d => {
        const tenSV = d.sinhVien ? d.sinhVien.hoTen.toLowerCase() : '';
        const tenMH = d.monHoc ? d.monHoc.tenMon.toLowerCase() : '';
        return tenSV.includes(keyword) || tenMH.includes(keyword);
    });
    
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    if (currentDiemPage > totalPages && totalPages > 0) currentDiemPage = totalPages;
    if (totalPages === 0) currentDiemPage = 1;

    renderDiems(filteredData);
    renderPagination(filteredData.length, 'pagination-diem', currentDiemPage, (newPage) => {
        currentDiemPage = newPage;
        handleSearchDiem();
    });
}

function renderDiems(data) {
    const tbody = document.getElementById('tbody-diem');
    if (!tbody) return;
    tbody.innerHTML = '';
    
    const start = (currentDiemPage - 1) * itemsPerPage;
    const paginatedData = data.slice(start, start + itemsPerPage);

    paginatedData.forEach(d => {
        const maSV = d.sinhVien ? d.sinhVien.maSV : 'N/A';
        const tenSV = d.sinhVien ? d.sinhVien.hoTen : 'N/A';
        const tenMH = d.monHoc ? d.monHoc.tenMon : 'N/A';
        // Hiển thị màu xanh cho điểm >= 5, màu đỏ cho điểm < 5
        const color = d.diemSo >= 5 ? '#96c93d' : '#ff4d4d'; 
        
        tbody.innerHTML += `
            <tr>
                <td>${d.id}</td><td>${maSV}</td><td>${tenSV}</td><td>${tenMH}</td>
                <td style="font-weight: bold; font-size: 1.1rem; color: ${color}">${d.diemSo}</td>
                <td>
                    <button class="glass-btn" style="padding: 5px 10px; font-size: 0.8rem" onclick="editDiem(${d.id})">Sửa</button>
                    <button class="glass-btn" style="padding: 5px 10px; font-size: 0.8rem; background: rgba(255,0,0,0.3)" onclick="deleteDiem(${d.id})">Xóa</button>
                </td>
            </tr>`;
    });
}

// Hàm này sẽ tự động lấy danh sách SV và MH hiện có đổ vào ô Dropdown
// --- 1. Lọc danh sách Sinh viên trong Modal ---
function filterModalSV() {
    const keyword = document.getElementById('search-modal-sv').value.toLowerCase();
    const svSelect = document.getElementById('diem-sv');
    
    // Xóa sạch danh sách cũ
    svSelect.innerHTML = '<option value="">-- Chọn Sinh Viên --</option>';
    
    // Duyệt qua dữ liệu, ai khớp từ khóa thì thêm vào Dropdown
    sinhVienData.forEach(sv => {
        const textToSearch = `${sv.maSV} - ${sv.hoTen}`.toLowerCase();
        if (textToSearch.includes(keyword)) {
            svSelect.innerHTML += `<option value="${sv.id}">${sv.maSV} - ${sv.hoTen}</option>`;
        }
    });
}

// --- 2. Lọc danh sách Môn học trong Modal ---
function filterModalMH() {
    const keyword = document.getElementById('search-modal-mh').value.toLowerCase();
    const mhSelect = document.getElementById('diem-mh');
    
    mhSelect.innerHTML = '<option value="">-- Chọn Môn Học --</option>';
    
    monHocData.forEach(mh => {
        const textToSearch = `${mh.maMon} - ${mh.tenMon}`.toLowerCase();
        if (textToSearch.includes(keyword)) {
            mhSelect.innerHTML += `<option value="${mh.id}">${mh.maMon} - ${mh.tenMon}</option>`;
        }
    });
}

// --- 3. Đổ dữ liệu ban đầu khi mở Modal ---
function populateDropdowns() {
    // Xóa rỗng các ô tìm kiếm
    const searchSv = document.getElementById('search-modal-sv');
    const searchMh = document.getElementById('search-modal-mh');
    if (searchSv) searchSv.value = '';
    if (searchMh) searchMh.value = '';
    
    // Gọi hàm lọc với từ khóa rỗng (sẽ hiển thị toàn bộ danh sách mặc định)
    filterModalSV();
    filterModalMH();
}

function openModalDiem() {
    populateDropdowns(); 
    document.getElementById('modal-diem').style.display = 'flex';
    document.getElementById('modal-title-diem').innerText = 'Nhập Điểm';
    document.getElementById('diem-id').value = '';
    document.getElementById('diem-sv').value = '';
    document.getElementById('diem-mh').value = '';
    document.getElementById('diem-so').value = '';
}

function closeModalDiem() { document.getElementById('modal-diem').style.display = 'none'; }

async function saveDiem() {
    const id = document.getElementById('diem-id').value;
    const svId = document.getElementById('diem-sv').value;
    const mhId = document.getElementById('diem-mh').value;
    const diemSo = document.getElementById('diem-so').value;

    if (!svId || !mhId || diemSo === '') {
        showToast("Vui lòng chọn đầy đủ Sinh viên, Môn học và Điểm!", false);
        return;
    }

    const diem = {
        sinhVienId: parseInt(svId),
        monHocId: parseInt(mhId),
        diemSo: parseFloat(diemSo)
    };
    
    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_URL_DIEM}/${id}` : API_URL_DIEM;
    if (id) diem.id = parseInt(id);

    try {
        await fetch(url, { method: method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(diem) });
        showToast(id ? "Cập nhật điểm thành công!" : "Nhập điểm thành công!");
        closeModalDiem();
        loadDiems();
    } catch (error) { showToast("Lỗi khi lưu điểm!", false); }
}

async function deleteDiem(id) {
    Swal.fire({
        title: 'Xóa điểm này?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ff4d4d',
        confirmButtonText: 'Đồng ý xóa',
        cancelButtonText: 'Hủy'
    }).then(async (result) => {
        if (result.isConfirmed) {
            try {
                await fetch(`${API_URL_DIEM}/${id}`, { method: 'DELETE' });
                showToast("Đã xóa điểm!");
                loadDiems(); 
            } catch (error) { showToast("Không thể xóa!", false); }
        }
    });
}

async function editDiem(id) {
    const d = diemData.find(x => x.id === id);
    if (!d) return;
    populateDropdowns();
    document.getElementById('modal-title-diem').innerText = 'Sửa Điểm';
    document.getElementById('diem-id').value = d.id;
    document.getElementById('diem-sv').value = d.sinhVienId;
    document.getElementById('diem-mh').value = d.monHocId;
    document.getElementById('diem-so').value = d.diemSo;
    document.getElementById('modal-diem').style.display = 'flex';
}

// ================= HÀM VẼ NÚT PHÂN TRANG =================
function renderPagination(totalItems, containerId, currentPage, onPageChange) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';
    
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    if (totalPages <= 1) return; 

    for (let i = 1; i <= totalPages; i++) {
        const btn = document.createElement('button');
        btn.className = `page-btn ${i === currentPage ? 'active' : ''}`;
        btn.innerText = i;
        btn.onclick = () => onPageChange(i);
        container.appendChild(btn);
    }
}

// ================= KHỞI CHẠY KHI MỞ WEB =================
window.onload = function() {
    loadSinhViens();
    loadMonHocs();
    loadDiems(); // <-- Thêm dòng này
};