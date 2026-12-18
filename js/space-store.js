/** Trusted-space records shared by administration and portal navigation. */
(function (global) {
    'use strict';
    if (global.SpaceStore) return;

    const prefix = 'lg-trusted-spaces:v1:';
    const storageKey = prefix + 'snapshot';
    const version = '1';
    const clone = value => JSON.parse(JSON.stringify(value));
    const originalSpaces = {
    "overview": {
        "heroImg": "images/space-hero.jpg",
        "heroBadge": "龙岗区数据要素改革试点",
        "heroTitle": "龙岗可信数据空间",
        "heroSubtitle": "以可信数据空间为基础，以数据交易为纽带，以数商培育为抓手，构建数据要素流通的完整生态闭环",
        "lead": "龙岗区作为深圳市数据要素改革试点区，积极探索数据空间建设运营模式，以“构建数据可信流通环境、释放数据要素价值”为核心，聚合语言服务、城市治理、具身智能、公共数据和农贸等专题空间。",
        "stats": [
            {
                "value": "292",
                "unit": "亿+",
                "label": "数据资源总量"
            },
            {
                "value": "5",
                "unit": "大",
                "label": "可信数据空间"
            },
            {
                "value": "2000",
                "unit": "P",
                "label": "算力集群规模"
            },
            {
                "value": "12.62",
                "unit": "亿+",
                "label": "数据服务调用量"
            }
        ],
        "sections": [
            {
                "title": "数据空间：可信流通基础设施",
                "content": "龙岗可信数据空间是基于隐私计算、区块链等先进技术构建的数据流通基础设施，为企业提供数据安全存储、传输、计算的一体化服务。通过\"数据可用不可见\"的技术方案，在保障数据安全的前提下，实现跨行业、跨领域的数据共享与价值释放。目前已汇聚业务数据292亿条，形成覆盖政务、产业、民生等多领域的综合性数据资源池。",
                "features": []
            },
            {
                "title": "\"1+N\"授权运营体系",
                "content": "建设区级公共数据授权运营平台，构建\"1+N\"公共数据授权运营体系，以公共数据为牵引，带动行业数据、区域数据的融合应用与价值挖掘。数据服务调用量已突破12.62亿次，涵盖企业工商、地理信息、交通出行、医疗健康等多个领域。",
                "features": []
            },
            {
                "title": "五个专题空间",
                "content": "",
                "features": []
            },
            {
                "title": "数商生态：培育数据服务主体",
                "content": "龙岗区大力培育数商生态，引入数据集成、安全审计、数据经纪、合规评估等各类专业服务机构，构建完善的数据服务支撑体系。通过举办数据应用创新大赛、建设数据要素集聚园区等举措，持续吸引优质数商资源集聚，推动数据要素市场健康发展。",
                "features": []
            }
        ]
    },
    "embodied": {
        "heroImg": "images/space-hero-robot.jpg",
        "heroBadge": "全国首个人工智能与机器人数据聚合服务中心",
        "heroTitle": "具身智能可信数据空间",
        "heroSubtitle": "聚焦机器人训练数据生产、标注加工与智能模型训练，构建具身智能全链条数据服务体系",
        "lead": "龙岗区以\"All in AI\"战略为引领，率先建设全国首个人工智能与机器人数据聚合服务中心，聚焦具身智能行业数据标准统一、采集效率提升、共享机制建立，为机器人产业发展提供高质量数据底座。",
        "stats": [
            {
                "value": "1500",
                "unit": "+",
                "label": "高质量数据集"
            },
            {
                "value": "40",
                "unit": "+",
                "label": "语料数据供应商"
            },
            {
                "value": "6",
                "unit": "大",
                "label": "功能模块"
            },
            {
                "value": "200",
                "unit": "万",
                "label": "单企最高扶持额"
            }
        ],
        "sections": [
            {
                "title": "数据聚合服务中心：六大核心模块",
                "content": "人工智能与机器人数据聚合服务中心由龙岗区政务服务和数据管理局联合深圳数据交易所、深圳市人工智能与机器人研究院共建，设立六大功能模块：具身智能数据生产中心、标注加工中心、质量评估中心、知识库中心、语料推荐中心和训推中心。已汇聚40多家人工智能语料数据供应商和20多家服务商，提供超1500个高质量数据集。",
                "features": []
            },
            {
                "title": "数据生产与训练：从采集到模型",
                "content": "数据空间覆盖机器人训练数据的全生命周期——从多模态感知数据采集、自动化标注加工、质量评估到模型训练推理。通过标准化的数据管道和质量评估体系，确保训练数据的准确性和一致性，大幅降低具身智能企业的数据获取成本和模型开发周期。",
                "features": []
            },
            {
                "title": "产业扶持：真金白银助力创新",
                "content": "龙岗区2025年推出具身智能机器人应用扶持项目，对工程化样机阶段按研发投入的5%提供支持，首次销售按制备成本总额的50%提供支持，单个企业每年合计最高支持200万元。通过政策引导与资金扶持，加速具身智能从实验室走向应用场景。",
                "features": []
            },
            {
                "title": "应用场景：多领域深度融合",
                "content": "",
                "features": [
                    {
                        "title": "工业制造",
                        "desc": "智能机器人用于精密装配、质检、仓储分拣"
                    },
                    {
                        "title": "服务机器人",
                        "desc": "酒店、餐饮、零售等场景的智能服务应用"
                    },
                    {
                        "title": "医疗康复",
                        "desc": "康复机器人辅助训练与远程医疗协助"
                    },
                    {
                        "title": "教育科研",
                        "desc": "机器人教学实训与科研数据共享"
                    }
                ]
            }
        ]
    },
    "public": {
        "heroImg": "images/hero-public-data.jpg",
        "heroBadge": "公共数据授权运营专区",
        "heroTitle": "公共数据可信数据空间",
        "heroSubtitle": "以公共数据授权运营为牵引，构建依法合规、安全可信、场景驱动的数据流通服务体系",
        "lead": "公共数据可信数据空间围绕政务服务、城市治理、民生保障和产业发展等高价值场景，提供公共数据目录、授权运营、可信计算、服务调用和合规审计的一体化能力，让公共数据在安全可控的环境中释放应用价值。",
        "stats": [
            {
                "value": "292",
                "unit": "亿+",
                "label": "公共数据资源汇聚"
            },
            {
                "value": "12.62",
                "unit": "亿+",
                "label": "数据服务调用量"
            },
            {
                "value": "50",
                "unit": "+",
                "label": "高价值应用场景"
            },
            {
                "value": "1+N",
                "unit": "",
                "label": "授权运营体系"
            }
        ],
        "sections": [
            {
                "title": "公共数据目录：资源统一编目",
                "content": "围绕人口、法人、空间地理、教育、交通、市场主体等公共数据主题，建立统一目录、统一标签和统一服务入口，帮助数据需求方快速识别可申请、可调用、可融合的数据资源。",
                "features": []
            },
            {
                "title": "授权运营：依法合规流通",
                "content": "依托区级公共数据授权运营平台，形成申请、审核、授权、交付、使用、审计的闭环流程，支撑公共数据在企业服务、惠企政策、城市治理和民生服务等场景中的合规应用。",
                "features": []
            },
            {
                "title": "可信技术：安全可控使用",
                "content": "通过隐私计算、接口鉴权、调用留痕、用途约束和安全审计等能力，实现数据可用不可见、流向可追踪、使用可核验，保障公共数据在跨主体协作中的安全可信。",
                "features": []
            },
            {
                "title": "典型场景：服务治理与产业",
                "content": "",
                "features": [
                    {
                        "title": "政务服务",
                        "desc": "支撑身份核验、资格核验、材料免提交等便民服务"
                    },
                    {
                        "title": "合规风控",
                        "desc": "对授权、调用、用途和审计过程形成可追溯链路"
                    },
                    {
                        "title": "城市治理",
                        "desc": "面向交通、教育、医疗、市场监管等场景提供数据支撑"
                    },
                    {
                        "title": "产业赋能",
                        "desc": "以公共数据产品化服务带动企业创新和数商生态发展"
                    }
                ]
            }
        ]
    }
};
    const order = ['overview', 'language', 'city-governance', 'embodied', 'public', 'agri-trade'];
    const glyphs = ['network', 'chat', 'grid', 'robot', 'shield', 'leaf'];
    const defaults = order.map((id, index) => {
        const catalog = global.SpaceExampleCatalog[id];
        const content = originalSpaces[id] || {
            heroImg: catalog.cover, heroBadge: catalog.badge, heroTitle: catalog.title,
            heroSubtitle: catalog.subtitle, lead: catalog.intro, stats: [],
            sections: catalog.sections.map(section => ({ title: section[0], content: section[1], features: [] }))
        };
        return { ...content, id, status: 'online', navIcon: { type: 'svg', name: glyphs[index] } };
    });
    defaults[0].sections[2].features = defaults.slice(1).map(record => ({
        title: record.heroTitle,
        desc: record.id === 'embodied' ? '面向机器人与具身智能数据协作。'
            : record.id === 'public' ? '支撑公共数据的可信流通与开发利用。' : record.heroSubtitle,
        spaceId: record.id
    }));
    let records = clone(defaults);

    function read() {
        try {
            const snapshot = JSON.parse(localStorage.getItem(storageKey));
            if (snapshot?.version === version && Array.isArray(snapshot.records)) records = snapshot.records;
        } catch { /* Keep the current in-memory state when storage is unavailable. */ }
        return records;
    }
    function changed() {
        global.dispatchEvent(new CustomEvent('trusted-space-change'));
    }
    function commit(next) {
        const snapshot = { version, records: next };
        // Keep the editor open if a large upload cannot be stored for cross-page use.
        localStorage.setItem(storageKey, JSON.stringify(snapshot));
        records = clone(next);
        changed();
    }
    function reset() {
        const owned = [];
        for (let index = 0; index < localStorage.length; index++) {
            const key = localStorage.key(index);
            if (key?.startsWith(prefix)) owned.push(key);
        }
        owned.forEach(key => localStorage.removeItem(key));
        localStorage.removeItem('ds-preview-data');
        records = clone(defaults);
        localStorage.setItem(storageKey, JSON.stringify({ version, records }));
    }
    try {
        const snapshot = JSON.parse(localStorage.getItem(storageKey));
        const reload = global.performance?.getEntriesByType('navigation')[0]?.type === 'reload';
        if (reload || snapshot?.version !== version) reset();
        else read();
    } catch { records = clone(defaults); }

    const joinDefaults = {
        language: 'pending',
        'city-governance': 'available',
        embodied: 'approved',
        public: 'rejected',
        'agri-trade': 'available'
    };
    const joinKey = id => prefix + 'join:' + id;

    function getJoinState(id) {
        if (!Object.hasOwn(joinDefaults, id)) return null;
        let pendingAt;
        try { pendingAt = Number(localStorage.getItem(joinKey(id))); }
        catch { /* The default state remains visible if storage is blocked. */ }
        if (!pendingAt) return { status: joinDefaults[id] };
        const remaining = pendingAt - Date.now();
        return remaining > 0 ? { status: 'submitting', remaining } : { status: 'pending' };
    }

    function applyToJoin(id) {
        const state = getJoinState(id);
        if (!state || !['available', 'rejected'].includes(state.status)) return;
        // 记录受理时间，切换页面后继续剩余过渡，受理后等待第三方审核。
        localStorage.setItem(joinKey(id), String(Date.now() + 1000));
    }

    global.SpaceStore = {
        storageKey,
        joinKey,
        getJoinState,
        applyToJoin,
        list: () => clone(read()),
        get: id => clone(read().find(record => record.id === id) || null),
        save(record) {
            const next = clone(read());
            const index = next.findIndex(item => item.id === record.id);
            if (index < 0) throw new Error('未找到对应的可信数据空间，请返回列表后重试。');
            next[index] = { ...next[index], ...clone(record) };
            commit(next);
        },
        move(id, direction) {
            const next = clone(read());
            const index = next.findIndex(record => record.id === id);
            const target = index + direction;
            if (index < 0 || target < 0 || target >= next.length) return false;
            [next[index], next[target]] = [next[target], next[index]];
            commit(next);
            return true;
        },
        preview(record) {
            const token = 'p-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
            localStorage.setItem(prefix + 'preview:' + token, JSON.stringify(record));
            return 'space-preview.html?space=' + encodeURIComponent(record.id || '') + '&preview=' + token;
        },
        getPreview(token) {
            try { return JSON.parse(localStorage.getItem(prefix + 'preview:' + token)); }
            catch { return null; }
        }
    };
    global.addEventListener('storage', event => {
        if (event.key === storageKey) { read(); changed(); }
    });
})(window);
