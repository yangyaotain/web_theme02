(function () {
    'use strict';

    const store = window.DataProductionLineStore;
    const sectionEditor = window.ContentSectionEditor;
    const detail = document.getElementById('lineDetail');
    const platformTitle = document.title;
    const isPreview = new URLSearchParams(location.search).has('preview');

    function escape(value) {
        return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
    }

    function icon(name) {
        return `<span class="material-symbols-outlined" aria-hidden="true">${escape(name)}</span>`;
    }

    function image(source, alt = '') {
        const src = store.imageSrc(source);
        return src ? `<img src="${escape(src)}" alt="${escape(alt)}">` : '';
    }

    function paragraphs(text) {
        return String(text || '').split('\n').filter(line => line.trim()).map(line => `<p>${escape(line)}</p>`).join('');
    }

    function renderImageGrid(card) {
        const { rows, columns, preset } = card.layout;
        return Array.from({ length: rows }, (_, index) => {
            const blocks = card.blocks.slice(index * columns, (index + 1) * columns);
            if (!blocks.some(block => block.kind === 'image' ? store.imageSrc(block.visual?.src) : block.text.trim())) return '';
            const widths = blocks.map(block => `minmax(0, ${block.ratio}fr)`).join(' ');
            const legacyLayout = preset === 'left-right' && blocks[0].kind === 'text' && blocks[1].kind === 'image' && blocks.every(block => block.ratio === 1);
            return `<div class="line-image-row"${legacyLayout ? ' data-layout="left-right"' : ''} style="--line-grid-columns: ${widths}">
                ${blocks.map(block => block.kind === 'image'
                    ? `<div class="content-image">${image(block.visual?.src, block.visual?.name)}</div>`
                    : `<div class="content-text">${paragraphs(block.text)}</div>`).join('')}
            </div>`;
        }).join('');
    }

    function renderCards(cards) {
        let number = 0;
        let group = '';
        let result = '';
        cards.filter(sectionEditor.hasCardContent).forEach(card => {
            if (card.type === 'image-grid') {
                if (group) result += `<div class="case-grid">${group}</div>`;
                result += renderImageGrid(card);
                group = '';
                return;
            }
            let visual = '';
            if (card.type === 'sequence') visual = String(++number);
            if (card.type === 'icon') visual = card.visual?.type === 'image'
                ? image(card.visual.src) : icon(card.visual?.name || 'description');
            group += `<div class="case-card${card.type === 'integrated' ? ' case-card-wide' : ''}">
                ${visual ? `<div class="case-card-icon">${visual}</div>` : ''}
                ${card.title ? `<h3 class="case-card-title">${escape(card.title)}</h3>` : ''}
                ${card.desc ? `<div class="case-card-desc">${paragraphs(card.desc)}</div>` : ''}
            </div>`;
        });
        return result + (group ? `<div class="case-grid">${group}</div>` : '');
    }

    function renderDetail(line) {
        let chapterNumber = 0;
        const sections = sectionEditor.normalize({ sections: line.sections }).sections
            .filter(sectionEditor.hasSectionContent);
        return `<article class="article">
            <header class="article-hero">
                ${image(line.heroImg)}
                <div class="article-hero-content">
                    ${line.badge ? `<span class="article-badge">${escape(line.badge)}</span>` : ''}
                    <h1 class="article-title">${escape(line.heroTitle || '数据生产线')}</h1>
                    ${line.heroSubtitle ? `<p class="article-subtitle">${escape(line.heroSubtitle)}</p>` : ''}
                    ${isPreview || !line.entryUrl ? '' : `<div class="hero-actions">
                        <button type="button" class="enter-space-button" id="lineAction" aria-live="polite"></button>
                    </div>`}
                </div>
            </header>
            ${line.lead || sections.length ? `<div class="article-body">
                ${line.lead ? `<div class="article-lead">${paragraphs(line.lead)}</div>` : ''}
                ${sections.map(section => section.type === 'related-links' ? sectionEditor.renderLinks(section) : `<section class="article-section">
                    ${section.title ? `<div class="section-header"><span class="section-number">${++chapterNumber}</span><h2 class="section-title">${escape(section.title)}</h2></div>` : ''}
                    ${section.content ? `<div class="section-content">${paragraphs(section.content)}</div>` : ''}
                    ${renderCards(section.cards)}
                </section>`).join('')}
            </div>` : ''}
        </article>`;
    }

    function selectLine(line) {
        detail.innerHTML = renderDetail(line);
        document.title = `${line.heroTitle || '数据生产线'} · ${platformTitle}`;
    }

    function showEmpty(message) {
        detail.innerHTML = `<article class="article line-empty">${escape(message)}</article>`;
        document.title = `数据生产线 · ${platformTitle}`;
    }

    if (isPreview) {
        document.querySelector('nav-bar').hidden = true;
        document.getElementById('linePreviewBar').hidden = false;
        document.getElementById('linePreviewClose').addEventListener('click', () => window.close());
        let preview = null;
        try { preview = JSON.parse(sessionStorage.getItem(store.previewKey)); } catch { /* Expired preview. */ }
        if (preview) {
            selectLine({ ...store.normalize(preview), id: 'preview' });
        } else {
            showEmpty('预览已失效，请从编辑表单重新打开。');
        }
        return;
    }

    const access = window.ProductionLineAccess;
    const dialog = document.getElementById('lineApply');
    const form = document.getElementById('lineApplyForm');
    const fields = form.elements;
    const error = document.getElementById('lineApplyError');
    let records = [];
    let selected;

    function updateAction() {
        if (!selected?.entryUrl) {
            dialog.close();
            return;
        }
        const { status, record } = access.state(selected.id);
        const states = {
            guest: ['login', '申请加入生产线', '登录后可申请加入'],
            new: ['add_circle', '申请加入生产线', ''],
            pending: ['hourglass_top', '申请审批中', '已提交申请，请等待平台审核'],
            scheduled: ['event', '授权待生效', '审核已通过，授权将于 ' + record?.start + ' 生效'],
            approved: ['open_in_new', '进入生产线', '授权有效期至 ' + record?.end],
            rejected: ['refresh', '重新申请', '申请未通过，重新申请时可查看审核意见'],
            expired: ['refresh', '重新申请', '授权已于 ' + record?.end + ' 到期']
        };
        const [glyph, label, hint] = states[status];
        const action = document.getElementById('lineAction');
        action.title = hint;
        action.innerHTML = icon(glyph) + '<span>' + label + '</span>';
        action.disabled = status === 'pending' || status === 'scheduled';
        if (dialog.open) {
            if (dialog.dataset.line !== selected.id || !['new', 'rejected', 'expired'].includes(status)) dialog.close();
            else fields.lineName.value = selected.heroTitle;
        }
    }

    function updateCount() {
        document.getElementById('linePurposeCount').textContent = fields.purpose.value.length + '/500';
    }

    function handleAction() {
        if (!selected?.entryUrl) return;
        const { status, record } = access.state(selected.id);
        if (status === 'guest') {
            location.href = 'login.html?joinLine=' + encodeURIComponent(selected.id);
            return;
        }
        if (status === 'approved') {
            const target = access.entry(selected.id);
            if (!target) return loadLines();
            window.open(target, '_blank', 'noopener,noreferrer');
            return;
        }
        if (!['new', 'rejected', 'expired'].includes(status)) return updateAction();
        form.reset();
        dialog.dataset.line = selected.id;
        fields.lineName.value = selected.heroTitle;
        for (const name of ['company', 'code', 'applicant']) fields[name].value = access.current[name];
        fields.phone.value = record?.phone || access.current.phone;
        fields.purpose.value = record?.purpose || '';
        fields.start.min = fields.start.value = fields.end.min = access.day();
        if (record?.end >= access.day()) fields.end.value = record.end;
        const reason = document.getElementById('lineRejectReason');
        reason.hidden = status !== 'rejected';
        reason.textContent = reason.hidden ? '' : '上次拒绝原因：' + record.opinion;
        error.classList.remove('show');
        updateCount();
        dialog.showModal();
        document.body.classList.add('service-apply-modal-open');
        dialog.querySelector('.service-apply-body').scrollTop = 0;
    }

    detail.addEventListener('click', event => {
        if (event.target.closest('#lineAction')) handleAction();
    });
    dialog.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => dialog.close()));
    dialog.addEventListener('close', () => document.body.classList.remove('service-apply-modal-open'));
    fields.purpose.addEventListener('input', updateCount);
    fields.start.addEventListener('change', () => {
        fields.end.min = fields.start.value || access.day();
        if (fields.end.value < fields.end.min) fields.end.value = '';
    });
    form.addEventListener('input', () => error.classList.remove('show'));
    form.addEventListener('submit', event => {
        event.preventDefault();
        try {
            access.apply(dialog.dataset.line, Object.fromEntries(new FormData(form)));
        } catch (problem) {
            error.textContent = problem.message;
            error.classList.add('show');
            return;
        }
        dialog.close();
        GlobalDialog.success({ title: '申请提交成功', desc: '请等待平台审核，可在生产线详情页查看审批状态。' });
    });

    function selectRequestedLine() {
        const requested = new URLSearchParams(location.search).get('line');
        const line = requested ? records.find(entry => entry.id === requested) : records[0];
        selected = line;
        if (line) {
            selectLine(line);
        } else {
            showEmpty(requested ? '该生产线尚未发布、已下架或已删除，请从门户导航选择其他生产线。' : '暂无已发布的数据生产线。');
            detail.querySelector('.line-empty').insertAdjacentHTML('beforeend', '<a href="index.html" class="btn btn-outline">' + icon('home') + '返回首页</a>');
        }
        updateAction();
        window.dispatchEvent(new Event('production-line-selection-change'));
    }

    function loadLines() {
        records = store.listForPortal();
        selectRequestedLine();
    }

    window.addEventListener('popstate', selectRequestedLine);
    window.addEventListener('data-production-line-change', loadLines);
    access.watch(loadLines);
    window.addEventListener('focus', updateAction);
    loadLines();
    const params = new URLSearchParams(location.search);
    if (params.get('apply') === '1' && selected) {
        try { history.replaceState(null, '', store.href(selected.id)); } catch { /* Local file navigation. */ }
        if (selected.entryUrl && ['new', 'rejected', 'expired'].includes(access.state(selected.id).status)) handleAction();
    }
})();
