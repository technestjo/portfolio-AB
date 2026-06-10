let siteData = {};

document.addEventListener('DOMContentLoaded', async () => {
    // جلب البيانات الحالية
    try {
        const res = await fetch('data.json');
        if(res.ok) {
            siteData = await res.json();
            populateForm();
        }
    } catch(e) {
        console.error("Failed to load data");
    }

    document.getElementById('admin-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const saveBtn = document.getElementById('save-btn');
        saveBtn.textContent = "جاري تجميع الملف...";
        saveBtn.disabled = true;

        const newData = {
            heroTitle: document.getElementById('input-title').value,
            heroSubtitle: document.getElementById('input-subtitle').value,
            logo: siteData.logo, 
            background: siteData.background,
            links: [],
            images: []
        };

        const logoFile = document.getElementById('input-logo').files[0];
        if (logoFile) newData.logo = await compressImage(logoFile, 500); 

        const bgFile = document.getElementById('input-bg').files[0];
        if (bgFile) newData.background = await compressImage(bgFile, 1200); 

        const linkItems = document.querySelectorAll('.link-item');
        linkItems.forEach(item => {
            newData.links.push({
                title: item.querySelector('.link-title').value,
                url: item.querySelector('.link-url').value,
                icon: item.querySelector('.link-icon').value,
                color: item.querySelector('.link-color').value
            });
        });

        const galleryItems = document.querySelectorAll('.gallery-item-input');
        for (let item of galleryItems) {
            let src = item.dataset.oldSrc;
            const fileInput = item.querySelector('.gallery-file');
            if (fileInput.files[0]) {
                src = await compressImage(fileInput.files[0], 800);
            }
            newData.images.push({
                src: src,
                title: item.querySelector('.gallery-title').value,
                desc: item.querySelector('.gallery-desc').value
            });
        }

        // إنشاء ملف للتنزيل
        const dataStr = JSON.stringify(newData, null, 2);
        const blob = new Blob([dataStr], {type: "application/json"});
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = 'data.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        siteData = newData;
        document.getElementById('logo-preview').src = newData.logo;
        document.getElementById('bg-preview').src = newData.background;
        
        const msg = document.getElementById('success-msg');
        msg.style.display = 'block';
        window.scrollTo(0,0);
        setTimeout(() => msg.style.display = 'none', 6000);

        saveBtn.textContent = "تنزيل ملف التعديلات (data.json)";
        saveBtn.disabled = false;
    });
});

function populateForm() {
    document.getElementById('input-title').value = siteData.heroTitle || '';
    document.getElementById('input-subtitle').value = siteData.heroSubtitle || '';
    document.getElementById('logo-preview').src = siteData.logo || '';
    document.getElementById('bg-preview').src = siteData.background || '';

    if(siteData.links) siteData.links.forEach(link => addLinkField(link));
    if(siteData.images) siteData.images.forEach(img => addGalleryField(img));
}

function addLinkField(data = {title: '', url: '', icon: 'fa-solid fa-link', color: '#b07d62'}) {
    const container = document.getElementById('links-container');
    const div = document.createElement('div');
    div.className = 'repeater-item link-item';
    div.innerHTML = `
        <div class="fields">
            <div class="repeater-row">
                <div><label>الاسم</label><input type="text" class="link-title" value="${data.title}" required></div>
                <div><label>الرابط</label><input type="url" class="link-url" value="${data.url}" required></div>
            </div>
            <div class="repeater-row">
                <div><label>الأيقونة</label><input type="text" class="link-icon" value="${data.icon}"></div>
                <div><label>لون الزر</label><input type="color" class="link-color" value="${data.color}" style="height:40px; padding:0;"></div>
            </div>
        </div>
        <button type="button" class="btn-danger" onclick="this.parentElement.remove()"><i class="fa-solid fa-trash"></i></button>
    `;
    container.appendChild(div);
}

function addGalleryField(data = {src: 'images/placeholder.png', title: '', desc: ''}) {
    const container = document.getElementById('gallery-container');
    const div = document.createElement('div');
    div.className = 'repeater-item gallery-item-input';
    div.dataset.oldSrc = data.src;
    div.innerHTML = `
        <img class="image-preview" src="${data.src}">
        <div class="fields">
            <div class="repeater-row">
                <div><label>تغيير الصورة</label><input type="file" class="gallery-file" accept="image/*"></div>
            </div>
            <div class="repeater-row">
                <div><label>العنوان</label><input type="text" class="gallery-title" value="${data.title}" required></div>
                <div><label>الوصف</label><input type="text" class="gallery-desc" value="${data.desc}"></div>
            </div>
        </div>
        <button type="button" class="btn-danger" onclick="this.parentElement.remove()"><i class="fa-solid fa-trash"></i></button>
    `;
    container.appendChild(div);
    const fileInput = div.querySelector('.gallery-file');
    const imgPreview = div.querySelector('img');
    fileInput.addEventListener('change', (e) => {
        if(e.target.files[0]) imgPreview.src = URL.createObjectURL(e.target.files[0]);
    });
}

document.getElementById('input-logo').addEventListener('change', function() {
    if(this.files[0]) document.getElementById('logo-preview').src = URL.createObjectURL(this.files[0]);
});
document.getElementById('input-bg').addEventListener('change', function() {
    if(this.files[0]) document.getElementById('bg-preview').src = URL.createObjectURL(this.files[0]);
});

function compressImage(file, maxSize) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target.result;
            img.onload = () => {
                let width = img.width, height = img.height;
                if (width > height) {
                    if (width > maxSize) { height = Math.round((height *= maxSize / width)); width = maxSize; }
                } else {
                    if (height > maxSize) { width = Math.round((width *= maxSize / height)); height = maxSize; }
                }
                const canvas = document.createElement('canvas');
                canvas.width = width; canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL('image/webp', 0.7));
            };
        };
    });
}
