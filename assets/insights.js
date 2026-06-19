// AI 洞見資料：以企業主角度，依實際數據生成「問題分析 / 問題來源 / 建議對策」
// 由 common.js 於載入資料後呼叫 buildInsights(D)
window.buildInsights = function (D) {
  const K = D.kpi;
  const nf = n => Number(Math.round(n)).toLocaleString('en-US');
  const money = n => 'NT$ ' + nf(n);
  const yi = n => (n / 1e8).toFixed(2) + ' 億';
  const wan = n => nf(Math.round(n / 10000)) + ' 萬';
  const pct = n => n.toFixed(1) + '%';

  // ---- 衍生指標 ----
  const notConv = K.leads - K.converted;
  const avgTicket = K.order_amount / K.converted;
  const avgCost = K.buy_amount / K.buy_count;
  const spread = K.order_amount - K.buy_amount;          // 成交-收購（非嚴格毛利）
  const spreadPct = spread / K.order_amount * 100;
  const months = D.monthly.length;
  const last3 = D.monthly.slice(-3).reduce((a, b) => a + b.amount, 0) / 3;
  const prev3 = D.monthly.slice(-6, -3).reduce((a, b) => a + b.amount, 0) / 3;
  const momentum = prev3 ? (last3 - prev3) / prev3 * 100 : 0;
  const topSup = D.top_suppliers[0] || { name: '-', amount: 0 };
  const supShare = K.buy_amount ? topSup.amount / K.buy_amount * 100 : 0;
  const repTop = D.by_sales[0] || { sales: '-', amount: 0 };
  const repShare = K.order_amount ? repTop.amount / K.order_amount * 100 : 0;
  const repWeak = D.by_sales[D.by_sales.length - 1] || { sales: '-', amount: 0 };
  const prep = (D.inv_breakdown.find(x => x.cat === '待整備') || { count: 0 }).count;
  const stockVsSold = K.inv_count - K.orders;
  const apOverAr = K.ar_out ? (K.ap_out / Math.max(K.ar_out, 1)) : 0;

  const I = {};
  const add = (label, title, problem, source, actions) =>
    I[label] = { title, problem, source, actions };

  add('在庫車輛', '庫存水位與資金占用',
    `目前在庫 ${nf(K.inv_count)} 台，與累計成交 ${nf(K.orders)} 台規模相當（差 ${stockVsSold >= 0 ? '+' : ''}${nf(stockVsSold)} 台）。庫存是二手車最大的資金與折舊風險來源，車齡每多一天就吃掉利潤；其中「待整備」尚有 ${prep} 台未能上架販售，屬於純佔資金、零產出的部位。`,
    `收購（進車）節奏與銷售去化速度未對齊；待整備車輛卡在整備產線或缺料，無法轉為可售庫存。`,
    [`設定「庫齡警戒線」：超過 60/90 天的車輛自動列管，啟動降價或批售出清。`,
     `優先清理待整備 ${prep} 台，整備完成才算真庫存；估算每台整備天數與卡關原因。`,
     `用「在庫天數 × 資金成本」量化每台持有成本，回推合理收購量上限。`]);

  add('本期收購', '收購投入與去化平衡',
    `本期收購 ${nf(K.buy_count)} 台、投入 ${yi(K.buy_amount)}，平均每台成本約 ${wan(avgCost)}。收購是現金流出最大的環節，若進車速度長期高於賣車速度，庫存與應付款會同步膨脹。`,
    `收購決策可能偏重「拿到車源」而非「可獲利去化」；熱門車與滯銷車未分流控管。`,
    [`改用「以銷定收」：依各車型近 3 個月去化速度設定收購配額。`,
     `對主力收購來源談「帳期」與「保留價」，降低一次性現金壓力。`,
     `每台收購前先估「目標售價 − 整備成本 − 持有成本」，毛利不足者不收。`]);

  add('累計成交', '營收規模與成長動能',
    `累計成交 ${nf(K.orders)} 台、金額 ${yi(K.order_amount)}（資料涵蓋 ${months} 個月）。近 3 個月平均月成交 ${wan(last3)}，相對前 3 個月${momentum >= 0 ? '成長' : '衰退'} ${pct(Math.abs(momentum))}，是判斷生意冷熱的核心訊號。`,
    momentum >= 0
      ? `動能向上，須留意是否靠降價衝量；若毛利同步被壓縮，營收成長未必等於賺更多。`
      : `近期動能轉弱，可能是車源品質、定價、或業務跟進力道下降所致。`,
    [`把營收拆成「台數 × 客單價」雙軸追蹤，分辨是量增還是價增。`,
     `對成長/衰退車型分別擬定策略：強勢車守毛利、弱勢車控庫存。`,
     `建立月目標與週進度看板，落後即時補強廣告投放與帶看量。`]);

  add('買家數', '客戶池規模與經營深度',
    `客戶主檔共 ${nf(K.leads)} 位買家，其中 ${nf(K.converted)} 位已成交、${notConv} 位尚未成交。對二手車而言，老客戶回購與轉介紹的成本遠低於開發新客，客戶池的「質」比「量」更值得經營。`,
    `未成交 ${notConv} 位可能是報價未跟進、車況/預算不符，或缺乏再行銷機制而流失。`,
    [`把 ${notConv} 位未成交買家建成再行銷名單，依預算/車型推播對應車源。`,
     `導入成交後的售後關懷與回購提醒，提升終身價值（LTV）。`,
     `設計轉介紹獎勵，讓滿意客戶帶來低成本新客。`]);

  add('成交轉換率', '轉換率異常偏高的兩面性',
    `買家成交轉換率高達 ${pct(K.conv_rate)}（${K.converted}/${K.leads}）。表面亮眼，但二手車業正常落在 20–40%；${pct(K.conv_rate)} 多半代表「資料庫只記錄了已成交客戶」，真正的看車/詢問客流並未被完整記錄——也就是漏斗最上層是黑洞。`,
    `潛在客（來電、線上詢問、到店未成交）沒有進系統，導致分母被低估、轉換率虛高，無法反映真實行銷成效。`,
    [`建立完整客流漏斗：詢問 → 帶看 → 報價 → 成交，每階段都留紀錄。`,
     `用真實分母重算轉換率，才能評估廣告與業務的真實貢獻。`,
     `若轉換率經修正後仍偏高，檢視是否定價偏低（賣太快＝賣太便宜）。`]);

  add('應付收購款', '應收應付嚴重失衡的現金風險',
    `應付未付（欠供應商/車源）約 ${wan(K.ap_out)}，而應收未收僅 ${money(K.ar_out)}，兩者相差約 ${apOverAr >= 1 ? Math.round(apOverAr) : '數百'} 倍。代表「賣車多為即時收款、收車卻大量賒帳」，短期看現金充裕，但這是一筆隨時要清償的高額負債。`,
    `收購端以帳期進車（應付堆高），銷售端多為現金/貸款撥款（應收極低）；一旦銷售放緩，到期應付會瞬間壓垮現金流。`,
    [`建立應付到期日曆，對齊「賣車回款」與「付供應商」的時間軸。`,
     `保留相當於 1–2 個月應付（約 ${wan(K.ap_out / 2)}）的現金安全水位。`,
     `與主力來源談更長帳期或分期，把付款壓力攤平。`]);

  // 買家頁
  add('買家總數', I['買家數'] ? '客戶池規模' : '', '', '', []);
  I['買家總數'] = I['買家數'];
  I['已成交買家'] = I['累計成交'];
  add('平均客單', '客單價與毛利結構',
    `每位成交買家平均貢獻約 ${wan(avgTicket)}（總成交 ${yi(K.order_amount)} ÷ ${K.converted} 位）。對照平均每台收購成本 ${wan(avgCost)}，成交與收購的價差約 ${pct(spreadPct)}，是粗估的獲利空間。`,
    `客單價受車型結構與議價力影響；若低價車佔比高，營收雖在、毛利偏薄。`,
    [`分析高客單買家的車型偏好，集中資源經營高毛利車種。`,
     `推搭配銷售（保固、配件、貸款手續）提升每單貢獻。`,
     `對議價過度的成交檢討定價底線，守住價差 ${pct(spreadPct)}。`]);

  // 收購頁
  I['累計收購'] = I['本期收購'];
  add('收購總金額', '收購資金投入',
    `累計收購投入 ${yi(K.buy_amount)}，且最大來源「${topSup.name}」就佔了約 ${pct(supShare)}（${wan(topSup.amount)}）。來源過度集中，議價與斷貨風險都會升高。`,
    `車源依賴少數同業/拍場，談判籌碼弱、成本不易壓低。`,
    [`分散車源：開發 2–3 家替代來源，降低單一來源依賴。`,
     `對主力來源以「量」換「更好帳期或價格」。`,
     `追蹤各來源「進車後去化速度與毛利」，淘汰劣質來源。`]);
  add('平均收購成本', '單台收購成本控管',
    `平均每台收購成本約 ${wan(avgCost)}，對照平均客單 ${wan(avgTicket)}，單台粗略價差約 ${wan(avgTicket - avgCost)}。這個價差還要扣整備、金流、人事與庫存持有成本，才是真利潤。`,
    `收購估價若偏寬鬆，或整備成本未計入收購決策，會侵蝕單台利潤。`,
    [`建立「收購估價表」：以目標售價反推可收購上限。`,
     `把整備、持有成本納入收購試算，避免買貴。`,
     `對高價差車型加大收購、低價差車型收緊。`]);

  // 庫存頁
  I['庫存分類數'] = {
    title: '庫存結構分散度',
    problem: `在庫車輛分為 ${D.inv_breakdown.length} 個等級分類，最大宗為「${D.inv_breakdown[0].cat}」共 ${D.inv_breakdown[0].count} 台。結構是否健康，要看高週轉車與滯銷車的比重。`,
    source: `分類若集中在低毛利或慢去化等級，資金會卡在難賣的車上。`,
    actions: [`為每個分類設定「目標庫存上限」與「去化天數」。`,
      `滯銷分類定期降價或批售，釋放資金。`,
      `把資金往高週轉、高毛利分類傾斜。`]
  };
  I['最大宗分類'] = {
    title: '主力庫存集中風險',
    problem: `最大宗分類「${D.inv_breakdown[0].cat}」佔 ${D.inv_breakdown[0].count} 台，是庫存重心。重心車種若市場需求轉弱，整體去化與資金週轉都會受拖累。`,
    source: `收購偏好集中於單一等級，未隨市場需求動態調整。`,
    actions: [`緊盯主力分類的市場行情與去化速度，提早調節收購。`,
      `避免主力分類庫齡老化，超期即啟動促銷。`,
      `適度配置其他分類，分散需求風險。`]
  };

  // 成交頁
  I['成交總金額'] = I['累計成交'];
  I['業務人數'] = {
    title: '業務產能與人效',
    problem: `共 ${D.by_sales.length} 位業務，業績王「${repTop.sales}」一人就貢獻約 ${pct(repShare)}（${wan(repTop.amount)}），而最低者「${repWeak.sales}」僅 ${wan(repWeak.amount)}。業績過度集中於少數人，是組織的隱性風險。`,
    source: `頂尖業務的成交方法未被複製；新手缺乏帶看與成交訓練。`,
    actions: [`把業績王的話術、跟進節奏標準化成 SOP 供全員複製。`,
      `對後段業務設定輔導目標與帶看量門檻。`,
      `降低對單一業務的依賴，避免其離職造成營收斷層。`]
  };
  I['業績王'] = I['業務人數'];

  // 財會頁
  I['應收總額'] = {
    title: '應收規模偏低的解讀',
    problem: `應收車款總額僅 ${money(D.ar.total)}，相對營收極小。代表賣車幾乎都是即時收款（現金或貸款撥款），這對現金流是好事，但也意味幾乎沒有對買家的賒銷彈性。`,
    source: `銷售收款模式以現金/撥款為主，缺乏 B2B 或大客戶的賒帳安排。`,
    actions: [`維持即時收款的健康習慣，但對優質大客可設可控賒帳以擴大成交。`,
      `確保貸款撥款流程順暢，縮短撥款到帳天數。`]
  };
  I['應收未收'] = {
    title: '應收呆帳風險',
    problem: `應收未收 ${money(D.ar.out)}，金額雖小仍需控管，避免變成呆帳。任何賒銷都要設定回收期限與責任人。`,
    source: `少數結帳單未完成收款，可能缺乏催收機制。`,
    actions: [`對逾期應收設定催收節點與負責人。`,
      `每筆賒銷綁定回收日，超期凍結後續賒帳。`]
  };
  I['應付總額'] = I['應付收購款'];
  I['應付未付'] = I['應付收購款'];

  return I;
};
