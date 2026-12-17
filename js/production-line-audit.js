(function () {
    'use strict';
    const access = window.ProductionLineAccess;
    const store = window.DataProductionLineStore;
    const byId = id => document.getElementById(id);
    const filters = byId('auditFilters');
    const fields = filters.elements;
    const form = byId('auditForm');
    const params = new URLSearchParams(location.search);
    const id = params.get('id');
    params.delete('id');
    const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
    const icon = glyph => `<span class="material-symbols-outlined" aria-hidden="true">${glyph}</span>`;
    const statusText = { pending: '审批中', approved: '同意', rejected: '拒绝' };
    const dates = item => item.start + ' 至 ' + item.end;
    let titles;
    const lineTitle = item => titles.get(item.lineId) || item.lineName;
    function href(recordId) {
        const query = new URLSearchParams(params);
        if (recordId) query.set('id', recordId);
        return 'operation-production-line-audit.html?' + query;
    }

    function pageButton(number, text, disabled = false, active = false) {
        return `<button class="page-btn${active ? ' active' : ''}${disabled ? ' disabled' : ''}" data-page="${number}" ${disabled ? 'disabled' : ''}>${text}</button>`;
    }
    function pagination(count, page, total, size) {
        const sizes = [5, 10, 20].map(n => `<option value="${n}" ${size === n ? 'selected' : ''}>${n} 条/页</option>`);
        let html = `<span class="pagination-info">共 ${count} 条　<select aria-label="每页条数">${sizes.join('')}</select></span>`;
        html += pageButton(page - 1, icon('chevron_left') + '上一页', page === 1);
        for (let number = 1; number <= total; number++) {
            html += pageButton(number, number, false, number === page);
        }
        byId('auditPages').innerHTML = html + pageButton(page + 1, '下一页' + icon('chevron_right'), page === total);
    }

    function renderList(records) {
        const done = params.get('tab') === 'done';
        document.querySelectorAll('[data-tab]').forEach(button => {
            button.classList.toggle('active', button.dataset.tab === (done ? 'done' : 'pending'));
        });
        fields.result.hidden = !done;
        const q = (params.get('q') || '').toLowerCase();
        const line = params.get('line');
        const result = params.get('result');
        const from = params.get('from');
        const to = params.get('to');
        const rows = records.filter(item => {
            const date = item.created.slice(0, 10);
            return (item.status !== 'pending') === done
                && (!q || [item.company, item.applicant].some(text => text.toLowerCase().includes(q)))
                && (!line || item.lineId === line) && (!done || !result || item.status === result)
                && (!from || date >= from) && (!to || date <= to);
        });
        if (done) rows.sort((a, b) => b.reviewed.localeCompare(a.reviewed));
        const size = [5, 10, 20].includes(Number(params.get('size'))) ? Number(params.get('size')) : 10;
        const total = Math.max(1, Math.ceil(rows.length / size));
        const page = Math.max(1, Math.min(total, parseInt(params.get('page'), 10) || 1));
        params.set('page', page);
        const headers = ['申请主体', '申请生产线', '申请有效期', '申请人', '申请时间', '使用用途'];
        if (done) headers.push('处理结果', '审核意见');
        headers.push('操作');
        byId('auditHead').innerHTML = '<tr>' + headers.map(label => `<th scope="col">${label}</th>`).join('') + '</tr>';
        const description = text => `<td><div class="audit-description" title="${escape(text)}">${escape(text || '--')}</div></td>`;
        byId('auditRows').innerHTML = rows.slice((page - 1) * size, page * size).map(item => {
            const target = escape(href(item.id));
            return `<tr>
                <td><a class="link-blue" href="${target}">${escape(item.company)}</a></td>
                <td>${escape(lineTitle(item))}</td>
                <td class="audit-date-cell">${escape(item.start)}<br>至 ${escape(item.end)}</td>
                <td>${escape(item.applicant)}</td>
                <td class="audit-date-cell">${escape(item.created)}</td>
                ${description(item.purpose)}
                ${done ? `<td class="audit-${item.status}">${statusText[item.status]}</td>${description(item.opinion)}` : ''}
                <td><a class="link-blue audit-action" href="${target}">${done ? icon('visibility') + '查看' : icon('fact_check') + '审批'}</a></td>
            </tr>`;
        }).join('') || `<tr><td class="audit-empty" colspan="${headers.length}">暂无符合条件的生产线申请</td></tr>`;
        pagination(rows.length, page, total, size);
        try { history.replaceState(null, '', href()); } catch { /* Local files preserve filters in the detail link. */ }
    }

    const search = byId('searchLines');
    const choices = byId('lineChoices');
    function renderOptions(records) {
        const options = new Map(store.listForPortal().map(line => [line.id, line.heroTitle]));
        records.forEach(item => options.set(item.lineId, lineTitle(item)));
        fields.line.innerHTML = '<option value="">申请生产线</option>' + Array.from(options, ([key, title]) =>
            `<option value="${escape(key)}">${escape(title)}</option>`).join('');
        if (!options.has(params.get('line'))) params.delete('line');
        fields.line.value = params.get('line') || '';
        fields.line.hidden = options.size > 10;
        search.parentElement.hidden = !fields.line.hidden;
        search.value = options.get(fields.line.value) || '';
        choices.hidden = true;
    }
    function showChoices(word) {
        const matches = Array.from(fields.line.options).filter(option => !word || option.text.toLowerCase().includes(word.toLowerCase()));
        choices.innerHTML = matches.map(option => `<button type="button" data-line="${escape(option.value)}">${escape(option.value ? option.text : '全部生产线')}</button>`).join('')
            || '<span>未找到匹配的生产线</span>';
        choices.hidden = false;
    }
    function query() {
        for (const key of ['q', 'line', 'from', 'to', 'result']) {
            const value = fields[key].value.trim();
            if (value) params.set(key, value);
            else params.delete(key);
        }
        params.delete('page');
        fields.from.max = fields.to.value;
        fields.to.min = fields.from.value;
        renderList(access.list());
    }
    search.addEventListener('focus', () => showChoices(''));
    search.addEventListener('input', () => {
        showChoices(search.value);
        if (!search.value) {
            fields.line.value = '';
            query();
        }
    });
    search.addEventListener('keydown', event => {
        if (event.key === 'Enter') {
            event.preventDefault();
            choices.querySelector('button')?.click();
        }
        if (event.key === 'Escape') search.blur();
    });
    search.parentElement.addEventListener('focusout', event => {
        if (!search.parentElement.contains(event.relatedTarget)) {
            choices.hidden = true;
            search.value = fields.line.value ? fields.line.selectedOptions[0].text : '';
        }
    });
    choices.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button) return;
        fields.line.value = button.dataset.line;
        search.value = fields.line.value ? button.textContent : '';
        choices.hidden = true;
        query();
    });
    filters.addEventListener('submit', event => { event.preventDefault(); query(); });
    filters.addEventListener('change', event => {
        if (event.target.matches('select, input[type=date]')) query();
    });
    function reset(tab) {
        filters.reset();
        fields.line.value = '';
        search.value = '';
        params.set('tab', tab);
        query();
    }
    byId('resetFilters').addEventListener('click', () => reset(params.get('tab') || 'pending'));
    document.querySelectorAll('[data-tab]').forEach(button => button.addEventListener('click', () => reset(button.dataset.tab)));
    byId('auditPages').addEventListener('click', event => {
        const button = event.target.closest('button[data-page]');
        if (!button) return;
        params.set('page', button.dataset.page);
        renderList(access.list());
    });
    byId('auditPages').addEventListener('change', event => {
        params.set('size', event.target.value);
        params.delete('page');
        renderList(access.list());
    });

    function info(target, values, type = 'field-row') {
        byId(target).innerHTML = Object.entries(values).map(([label, value]) =>
            `<div class="${type}"><span class="lbl">${label}：</span><span class="val">${escape(value || '--')}</span></div>`
        ).join('');
    }
    function step(title, status, body) {
        return `<div class="flow-step">
            <div class="flow-step-header"><span class="flow-step-name">${icon('person')}${title}</span>
                <span class="flow-step-status audit-${status}"><span class="dot"></span>${statusText[status] || '提交'}</span>
            </div><div class="flow-step-body">${body}</div></div>`;
    }
    function renderDetail(item) {
        byId('auditBack').href = href();
        byId('missingRequest').hidden = !!item;
        byId('auditLayout').hidden = !item;
        if (!item) {
            byId('flowChart').close();
            return;
        }
        const pending = item.status === 'pending';
        byId('applicantCompany').textContent = item.company;
        info('requestInfo', {
            申请生产线: lineTitle(item), 申请有效期: dates(item), 申请时间: item.created, 使用用途: item.purpose
        }, 'summary-field');
        info('companyInfo', {
            主体类型: '法人或其他组织', 主体名称: item.company, 统一社会信用代码: item.code,
            法定代表人: item.representative, 注册地址: item.address
        });
        info('applicantInfo', { 申请人类型: '企业经办人', 申请人: item.applicant, 联系电话: item.phone });
        form.hidden = !pending;
        byId('flowStatus').textContent = pending ? '进行中' : '已结束';
        byId('flowSteps').innerHTML = step('平台运营方审批', item.status, pending
            ? '等待平台运营方审批'
            : `<div class="time-row">审批时间：${escape(item.reviewed)}</div><div class="audit-opinion">审批意见：${escape(item.opinion || '--')}</div>`)
            + step('提交申请', 'submitted', `<div class="person-name">${escape(item.applicant)}</div><div class="time-row">提交时间：${escape(item.created)}</div>`);
        byId('reviewNode').textContent = '平台运营方审批 · ' + statusText[item.status];
        byId('reviewNode').dataset.status = item.status;
    }
    byId('openChart').addEventListener('click', () => byId('flowChart').showModal());
    form.addEventListener('input', () => {
        const opinion = form.elements.opinion;
        opinion.placeholder = form.elements.decision.value === 'rejected' ? '请填写拒绝原因（必填）' : '请输入审批意见';
        byId('opinionCount').textContent = opinion.value.length + '/200';
        byId('reviewError').textContent = '';
    });
    form.addEventListener('submit', event => {
        event.preventDefault();
        try {
            access.review(id, form.elements.decision.value, form.elements.opinion.value);
        } catch (problem) {
            byId('reviewError').textContent = problem.message;
            return;
        }
        params.set('tab', 'done');
        params.delete('page');
        params.delete('result');
        GlobalDialog.success({ title: '提交成功', desc: '审批结果已保存，即将返回已审批列表。', onClose: () => location.replace(href()) });
    });

    function refresh() {
        const records = access.list();
        titles = new Map(store.list().map(line => [line.id, line.heroTitle]));
        if (id) return renderDetail(records.find(item => item.id === id));
        renderOptions(records);
        renderList(records);
    }
    byId('auditList').hidden = !!id;
    byId('auditDetail').hidden = !id;
    if (!id) {
        for (const key of ['q', 'from', 'to', 'result']) fields[key].value = params.get(key) || '';
        fields.from.max = fields.to.value;
        fields.to.min = fields.from.value;
    }
    access.watch(refresh);
    refresh();
})();
