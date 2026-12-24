(function () {
    'use strict';
    const lines = window.DataProductionLineStore;
    const key = lines.applicationsKey;
    const current = {
        company: '中国电子云', code: '91440300731109149K', applicant: '张睿', phone: '15812343213',
        address: '深圳市龙岗区龙城街道黄阁北路449号龙岗天安数码创新园', representative: '张瑞安'
    };
    const shuyuan = {
        company: '深圳市数源数据科技有限公司', code: '91440300MA5G9P6D8X', applicant: '张敏', phone: '13928476305',
        address: '深圳市龙岗区坂田街道雅宝路1号星河世界A栋', representative: '陈志远'
    };
    const zhixing = {
        company: '深圳市知行智能科技有限公司', code: '91440300MA5J3C7T4U', applicant: '刘欣', phone: '15817369284',
        address: '深圳市龙岗区宝龙街道宝龙四路智慧家园2栋', representative: '吴晓峰'
    };
    const yuntu = {
        company: '龙岗云途物流科技有限公司', code: '91440300MA5F9D6A2D', applicant: '林悦', phone: '13480956372',
        address: '深圳市龙岗区平湖街道华南大道1号华南城环球物流中心', representative: '周景明'
    };

    const pad = value => String(value).padStart(2, '0');
    function day(offset = 0) {
        const d = new Date();
        d.setDate(d.getDate() + offset);
        return [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-');
    }
    function now() {
        const d = new Date();
        return day() + ' ' + [d.getHours(), d.getMinutes(), d.getSeconds()].map(pad).join(':');
    }
    const purposes = {
        'low-altitude': '核对园区无人机巡检航迹的时间、飞行高度和速度，筛查异常定位点，生成巡检航线质量报告。',
        embodied: '对齐机械臂位姿与装配视频，标注抓取、放置动作及执行结果，构建装配任务训练集。',
        governance: '清洗并比对园区设备台账中的设备编号、设备类型、所属园区和运行状态。仅供内部治理分析，设备编号替换为匿名编码，移除联系人及电话。',
        'quality-dataset': '整理园区设备运维手册和脱敏工单，标注故障现象、原因与处理步骤，构建运维问答模型的训练集和评测集。'
    };
    function applicationDefaults(line, record) {
        const today = day();
        const reusePeriod = record?.end >= today && record.end >= record.start;
        // 仅为初始退回记录补全用途，不改写原审批内容或后续用户提交的用途。
        const previousPurpose = record?.id === 'cloud-governance' ? '' : record?.purpose;
        return {
            phone: record?.phone || current.phone,
            start: reusePeriod && record.start > today ? record.start : today,
            end: reusePeriod ? record.end : day(180),
            purpose: previousPurpose || purposes[line.id] || `使用${line.heroTitle}整理企业自有业务数据，核对缺失和重复记录，生成内部数据质量报告。`
        };
    }

    function seed() {
        function request(id, person, lineId, offset, time, purpose, status = 'pending', opinion = '') {
            return {
                id, ...person, lineId, lineName: lines.defaultTitle(lineId), purpose, status, opinion,
                start: day(offset), end: day(offset + 180), created: day(offset) + ' ' + time,
                reviewed: status === 'pending' ? '' : day(offset + 1) + ' 10:28:17'
            };
        }
        return [
            request('zhixing-qa', zhixing, 'quality-dataset', -1, '16:32:05', '整理制造业设备手册和维修记录，构建带出处的智能问答评测集。'),
            request('cloud-robot', current, 'embodied', -1, '10:21:38', '对齐抓取视频和机械臂位姿，标注装配工序的起止时间与执行结果。'),
            request('yuntu-flight', yuntu, 'low-altitude', -2, '14:42:12', '关联无人机配送航迹与订单签收时间，分析平湖仓到各配送点的航线时效。'),
            request('shuyuan-governance', shuyuan, 'governance', -3, '09:23:57', '统一物料编码，核对采购、库存和工单中的同一物料记录。'),
            request('cloud-governance', current, 'governance', -5, '15:07:24', '对园区设备台账进行数据清洗和跨表比对。', 'rejected', '请补充所需的台账字段、数据使用范围和脱敏方式后重新申请。'),
            request('shuyuan-vision', shuyuan, 'quality-dataset', -7, '11:23:46', '标注电子元件焊点图像，形成缺陷分类训练集和独立验证集。', 'approved', '同意按申请范围加工企业自有图像。'),
            request('cloud-flight', current, 'low-altitude', -12, '14:18:53', '核验园区巡检航线中的高度、速度和定位信息，识别异常采样点。', 'approved', '同意用于园区巡检数据质量分析。')
        ];
    }

    function list() {
        const saved = localStorage.getItem(key);
        if (saved) return JSON.parse(saved);
        const records = seed();
        localStorage.setItem(key, JSON.stringify(records));
        return records;
    }
    function persist(records) {
        localStorage.setItem(key, JSON.stringify(records));
        window.dispatchEvent(new Event('production-access-change'));
    }
    function state(lineId, records) {
        if (localStorage.getItem('lgk_logged_in') !== '1') return { status: 'guest' };
        const record = (records || list()).find(item => item.lineId === lineId && item.code === current.code);
        if (!record) return { status: 'new' };
        let status = record.status;
        if (status === 'approved') {
            if (record.end < day()) status = 'expired';
            else if (record.start > day()) status = 'scheduled';
        }
        return { status, record };
    }
    function published(id) {
        return lines.listForPortal().find(line => line.id === id);
    }
    function apply(lineId, { phone, start, end, purpose }) {
        const records = list();
        const line = published(lineId);
        if (!line?.entryUrl) throw new Error('该生产线已停止受理申请。');
        if (!['new', 'rejected', 'expired'].includes(state(lineId, records).status)) {
            throw new Error('登录或申请状态已变化，请返回生产线详情核对。');
        }
        if (!/^1[3-9]\d{9}$/.test(phone.trim())) throw new Error('请输入正确的手机号码。');
        if (!start || !end || start < day() || end < start) throw new Error('请核对有效期，开始日期不能早于今天，结束日期不能早于开始日期。');
        if (!purpose.trim() || purpose.length > 500) throw new Error('请填写使用用途，最多 500 字。');
        records.unshift({
            id: 'apply-' + (window.crypto?.randomUUID?.() || Date.now()), ...current,
            lineId, lineName: line.heroTitle, phone: phone.trim(), start, end, purpose: purpose.trim(),
            created: now(), status: 'pending', opinion: '', reviewed: ''
        });
        persist(records);
    }
    function review(id, status, opinion) {
        const records = list();
        const item = records.find(record => record.id === id);
        if (item?.status !== 'pending') throw new Error('申请不存在或已审批，请返回列表查看。');
        if (!['approved', 'rejected'].includes(status)) throw new Error('请选择审批结果。');
        if (status === 'rejected' && !opinion.trim()) throw new Error('请填写拒绝原因。');
        if (opinion.length > 200) throw new Error('审批意见不能超过 200 字。');
        if (status === 'approved' && (!published(item.lineId) || item.end < day())) {
            throw new Error('生产线未发布或申请有效期已过，无法同意该申请。');
        }
        Object.assign(item, { status, opinion: opinion.trim(), reviewed: now() });
        persist(records);
    }

    function entry(id) {
        const line = published(id);
        return line?.entryUrl && state(id).status === 'approved' ? line.entryUrl : '';
    }
    function watch(update) {
        window.addEventListener('storage', event => {
            if ([null, key, lines.storageKey, 'lgk_logged_in'].includes(event.key)) update();
        });
        window.addEventListener('production-access-change', update);
        window.addEventListener('portal-logout', update);
        window.addEventListener('pageshow', event => { if (event.persisted) update(); });
    }
    window.ProductionLineAccess = { current, day, applicationDefaults, list, state, apply, review, entry, watch, published };
})();
