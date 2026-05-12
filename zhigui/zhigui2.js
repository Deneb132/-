/* ================================================
 * 数据表：站点内容（留空，稍后填充）
 * key 与 HTML 中 data-id 对应
 * ================================================ */
const STATION_DATA = {
  // 示例结构（先留空，方便你后续一一填入）
  // "line1-station1": {
  //   name: "站点名",
  //   guest: "嘉宾 / 公司",
  //   quote: "独家访谈金句...",
  //   pitfall: "踩坑经历...",
  //   skills: ["能力1", "能力2"],
  //   collegeAdvice: "大学准备建议..."
  // },
};

/* ================================================
 * DOM 引用
 * ================================================ */
const modal       = document.getElementById('modal');
const tooltip     = document.getElementById('tooltip');
const routeBuilder= document.getElementById('routeBuilder');
const dropzone    = document.getElementById('routeDropzone');

/* ================================================
 * 点击站点 → 弹窗
 * ================================================ */
document.querySelectorAll('.station').forEach(station => {
  station.addEventListener('click', () => {
    const id = station.dataset.id;
    openModal(id, station);
  });

  // 悬停 → tooltip（大学准备建议）
  station.addEventListener('mouseenter', (e) => showTooltip(id = station.dataset.id, e));
  station.addEventListener('mousemove', moveTooltip);
  station.addEventListener('mouseleave', hideTooltip);

  // 拖拽支持
  station.setAttribute('draggable', 'true');
  station.addEventListener('dragstart', (e) => {
    e.dataTransfer.setData('text/plain', JSON.stringify({
      id: station.dataset.id,
      name: station.querySelector('text')?.textContent || ''
    }));
  });
});

function openModal(id, stationEl) {
  const data = STATION_DATA[id] || {};
  const name = data.name || stationEl.querySelector('text')?.textContent || '未命名站点';

  modal.querySelector('.modal-station-name').textContent = name;
  modal.querySelector('.modal-guest').textContent       = data.guest   || '嘉宾信息待补充';
  modal.querySelector('.modal-quote').textContent       = data.quote   || '（此处填充金句）';
  modal.querySelector('.modal-pitfall').textContent     = data.pitfall || '（此处填充踩坑经历）';

  const skillsEl = modal.querySelector('.modal-skills');
  skillsEl.innerHTML = '';
  (data.skills && data.skills.length ? data.skills : ['（此处填充能力要求）'])
    .forEach(s => {
      const li = document.createElement('li');
      li.textContent = s;
      skillsEl.appendChild(li);
    });

  modal.hidden = false;
}

function closeModal() { modal.hidden = true; }

modal.addEventListener('click', (e) => {
  if (e.target.dataset.close !== undefined) closeModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

/* ================================================
 * 悬停 tooltip
 * ================================================ */
function showTooltip(id, e) {
  const data = STATION_DATA[id] || {};
  tooltip.querySelector('.tooltip-content').textContent =
    data.collegeAdvice || '（大学准备建议待填充）';
  tooltip.hidden = false;
  moveTooltip(e);
}
function moveTooltip(e) {
  const pad = 14;
  tooltip.style.left = (e.clientX + pad) + 'px';
  tooltip.style.top  = (e.clientY + pad) + 'px';
}
function hideTooltip() { tooltip.hidden = true; }

/* ================================================
 * "我的跨界路线"
 * ================================================ */
document.getElementById('btnMyRoute').addEventListener('click', () => {
  routeBuilder.hidden = false;
});
document.querySelector('[data-close-builder]').addEventListener('click', () => {
  routeBuilder.hidden = true;
});

dropzone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropzone.classList.add('drag-over');
});
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
dropzone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropzone.classList.remove('drag-over');
  try {
    const { id, name } = JSON.parse(e.dataTransfer.getData('text/plain'));
    addChip(id, name);
  } catch (_) {}
});

function addChip(id, name) {
  // 避免重复
  if (dropzone.querySelector(`[data-chip-id="${id}"]`)) return;
  const placeholder = dropzone.querySelector('.dropzone-placeholder');
  if (placeholder) placeholder.remove();

  const chip = document.createElement('span');
  chip.className = 'route-chip';
  chip.dataset.chipId = id;
  chip.innerHTML = `${name} <button aria-label="移除">×</button>`;
  chip.querySelector('button').addEventListener('click', () => {
    chip.remove();
    if (!dropzone.children.length) {
      const p = document.createElement('span');
      p.className = 'dropzone-placeholder';
      p.textContent = '拖拽站点到这里';
      dropzone.appendChild(p);
    }
  });
  dropzone.appendChild(chip);
}

/* 导出：先占位，后续可改为图片 / PDF */
document.getElementById('btnExport').addEventListener('click', () => {
  const ids = [...dropzone.querySelectorAll('[data-chip-id]')].map(c => c.dataset.chipId);
  console.log('我的跨界路线：', ids);
  alert('已在控制台输出，后续可接入图片/PDF 导出');
});

/* 重置 */
document.getElementById('btnReset').addEventListener('click', () => {
  dropzone.innerHTML = '<span class="dropzone-placeholder">拖拽站点到这里</span>';
});