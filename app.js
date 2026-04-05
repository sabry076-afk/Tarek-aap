// =============================================
// Admin Panel - Composite Records Management
// =============================================

// State
let records = [];
let deleteTargetId = null;

// Initialize
document.addEventListener('DOMContentLoaded', function () {
    loadRecords();
    renderRecords();
});

// =============================================
// LocalStorage Operations
// =============================================

function loadRecords() {
    const stored = localStorage.getItem('tarekAppRecords');
    if (stored) {
        records = JSON.parse(stored);
    } else {
        // Add sample data on first load
        records = [
            {
                id: generateId(),
                name: 'مهمة تطوير الواجهة',
                description: 'تطوير واجهة المستخدم الرئيسية للتطبيق',
                category: 'تتبع المهام',
                date: '2026-04-01',
                status: 'نشط'
            },
            {
                id: generateId(),
                name: 'مراجعة الكود',
                description: 'مراجعة الكود البرمجي للوحدة الثانية',
                category: 'مراقبة التقدم',
                date: '2026-04-03',
                status: 'معلق'
            },
            {
                id: generateId(),
                name: 'تسليم المشروع',
                description: 'تسليم المشروع النهائي للعميل',
                category: 'التذكيرات',
                date: '2026-04-10',
                status: 'مكتمل'
            }
        ];
        saveRecords();
    }
}

function saveRecords() {
    localStorage.setItem('tarekAppRecords', JSON.stringify(records));
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

// =============================================
// Render Records
// =============================================

function renderRecords(filteredRecords) {
    var data = filteredRecords || records;
    var tbody = document.getElementById('recordsBody');
    var noRecords = document.getElementById('noRecords');

    if (data.length === 0) {
        tbody.innerHTML = '';
        noRecords.style.display = 'block';
        return;
    }

    noRecords.style.display = 'none';
    var html = '';

    for (var i = 0; i < data.length; i++) {
        var record = data[i];
        var statusClass = getStatusClass(record.status);
        html += '<tr>';
        html += '<td>' + (i + 1) + '</td>';
        html += '<td>' + escapeHtml(record.name) + '</td>';
        html += '<td>' + escapeHtml(record.description) + '</td>';
        html += '<td>' + escapeHtml(record.category) + '</td>';
        html += '<td>' + escapeHtml(record.date) + '</td>';
        html += '<td><span class="status-badge ' + statusClass + '">' + escapeHtml(record.status) + '</span></td>';
        html += '<td class="actions-cell">';
        html += '<button class="btn btn-edit" onclick="openEditModal(\'' + record.id + '\')">تعديل</button>';
        html += '<button class="btn btn-delete" onclick="openDeleteModal(\'' + record.id + '\')">حذف</button>';
        html += '</td>';
        html += '</tr>';
    }

    tbody.innerHTML = html;
}

function getStatusClass(status) {
    switch (status) {
        case 'نشط': return 'status-active';
        case 'معلق': return 'status-pending';
        case 'مكتمل': return 'status-completed';
        case 'ملغى': return 'status-cancelled';
        default: return '';
    }
}

function escapeHtml(text) {
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(text));
    return div.innerHTML;
}

// =============================================
// Search / Filter
// =============================================

function filterRecords() {
    var query = document.getElementById('searchInput').value.trim().toLowerCase();
    if (!query) {
        renderRecords();
        return;
    }

    var filtered = records.filter(function (record) {
        return record.name.toLowerCase().indexOf(query) !== -1 ||
            record.description.toLowerCase().indexOf(query) !== -1 ||
            record.category.toLowerCase().indexOf(query) !== -1 ||
            record.status.toLowerCase().indexOf(query) !== -1 ||
            record.date.indexOf(query) !== -1;
    });

    renderRecords(filtered);
}

// =============================================
// Add / Edit Modal
// =============================================

function openAddModal() {
    document.getElementById('modalTitle').textContent = 'إضافة سجل جديد';
    document.getElementById('recordForm').reset();
    document.getElementById('recordId').value = '';
    document.getElementById('recordDate').value = new Date().toISOString().split('T')[0];
    document.getElementById('recordModal').style.display = 'flex';
}

function openEditModal(id) {
    var record = records.find(function (r) { return r.id === id; });
    if (!record) return;

    document.getElementById('modalTitle').textContent = 'تعديل السجل';
    document.getElementById('recordId').value = record.id;
    document.getElementById('recordName').value = record.name;
    document.getElementById('recordDescription').value = record.description;
    document.getElementById('recordCategory').value = record.category;
    document.getElementById('recordDate').value = record.date;
    document.getElementById('recordStatus').value = record.status;
    document.getElementById('recordModal').style.display = 'flex';
}

function closeModal() {
    document.getElementById('recordModal').style.display = 'none';
}

function saveRecord(event) {
    event.preventDefault();

    var id = document.getElementById('recordId').value;
    var name = document.getElementById('recordName').value.trim();
    var description = document.getElementById('recordDescription').value.trim();
    var category = document.getElementById('recordCategory').value;
    var date = document.getElementById('recordDate').value;
    var status = document.getElementById('recordStatus').value;

    if (id) {
        // Edit existing record
        var index = records.findIndex(function (r) { return r.id === id; });
        if (index !== -1) {
            records[index].name = name;
            records[index].description = description;
            records[index].category = category;
            records[index].date = date;
            records[index].status = status;
            showToast('تم تعديل السجل بنجاح', 'success');
        }
    } else {
        // Add new record
        records.push({
            id: generateId(),
            name: name,
            description: description,
            category: category,
            date: date,
            status: status
        });
        showToast('تم إضافة السجل بنجاح', 'success');
    }

    saveRecords();
    renderRecords();
    closeModal();
    document.getElementById('searchInput').value = '';
}

// =============================================
// Delete Modal
// =============================================

function openDeleteModal(id) {
    deleteTargetId = id;
    document.getElementById('deleteModal').style.display = 'flex';
}

function closeDeleteModal() {
    deleteTargetId = null;
    document.getElementById('deleteModal').style.display = 'none';
}

function confirmDelete() {
    if (!deleteTargetId) return;

    records = records.filter(function (r) { return r.id !== deleteTargetId; });
    saveRecords();
    renderRecords();
    closeDeleteModal();
    showToast('تم حذف السجل بنجاح', 'success');
    document.getElementById('searchInput').value = '';
}

// =============================================
// Export to PDF
// =============================================

function exportToPDF() {
    if (records.length === 0) {
        showToast('لا توجد سجلات للتصدير', 'error');
        return;
    }

    var doc = new window.jspdf.jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
    });

    // Title
    doc.setFontSize(18);
    doc.text('Tarek App - Records Report', 148, 15, { align: 'center' });

    // Date
    doc.setFontSize(10);
    doc.text('Date: ' + new Date().toLocaleDateString('en-US'), 148, 22, { align: 'center' });

    // Table headers (in English for PDF compatibility)
    var headers = [['#', 'Name', 'Description', 'Category', 'Date', 'Status']];

    // Table data
    var data = records.map(function (record, index) {
        return [
            index + 1,
            record.name,
            record.description,
            record.category,
            record.date,
            record.status
        ];
    });

    doc.autoTable({
        head: headers,
        body: data,
        startY: 28,
        theme: 'grid',
        styles: {
            fontSize: 9,
            cellPadding: 4,
            halign: 'center',
            valign: 'middle'
        },
        headStyles: {
            fillColor: [26, 115, 232],
            textColor: 255,
            fontStyle: 'bold'
        },
        alternateRowStyles: {
            fillColor: [245, 245, 245]
        }
    });

    // Footer
    var pageCount = doc.internal.getNumberOfPages();
    for (var i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.text(
            'Page ' + i + ' of ' + pageCount,
            148, doc.internal.pageSize.height - 10,
            { align: 'center' }
        );
    }

    doc.save('tarek-app-report.pdf');
    showToast('تم تصدير التقرير بصيغة PDF بنجاح', 'success');
}

// =============================================
// Export to XLSX
// =============================================

function exportToXLSX() {
    if (records.length === 0) {
        showToast('لا توجد سجلات للتصدير', 'error');
        return;
    }

    // Prepare data
    var data = records.map(function (record, index) {
        return {
            '#': index + 1,
            'الاسم': record.name,
            'الوصف': record.description,
            'الفئة': record.category,
            'التاريخ': record.date,
            'الحالة': record.status
        };
    });

    // Create workbook and worksheet
    var wb = XLSX.utils.book_new();
    var ws = XLSX.utils.json_to_sheet(data);

    // Set column widths
    ws['!cols'] = [
        { wch: 5 },   // #
        { wch: 25 },  // Name
        { wch: 40 },  // Description
        { wch: 20 },  // Category
        { wch: 15 },  // Date
        { wch: 12 }   // Status
    ];

    XLSX.utils.book_append_sheet(wb, ws, 'السجلات');
    XLSX.writeFile(wb, 'tarek-app-report.xlsx');
    showToast('تم تصدير التقرير بصيغة XLSX بنجاح', 'success');
}

// =============================================
// Toast Notification
// =============================================

function showToast(message, type) {
    var toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = 'toast';
    if (type === 'success') {
        toast.classList.add('toast-success');
    } else if (type === 'error') {
        toast.classList.add('toast-error');
    }
    toast.style.display = 'block';

    setTimeout(function () {
        toast.style.display = 'none';
    }, 3000);
}

// =============================================
// Close modals on backdrop click
// =============================================

document.addEventListener('click', function (e) {
    if (e.target.id === 'recordModal') {
        closeModal();
    }
    if (e.target.id === 'deleteModal') {
        closeDeleteModal();
    }
});

// Close modals on Escape key
document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
        closeModal();
        closeDeleteModal();
    }
});
