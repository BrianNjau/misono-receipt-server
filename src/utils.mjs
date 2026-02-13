import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { setInterval, clearInterval } from "node:timers";
import ping from "ping";
import numeral from "numeral";
import { PRICE, SESSION_PATH } from "./constants.mjs";

// const opts = {
//   errorCorrectionLevel: 'H',
//   type: 'terminal',
//   quality: 0.95,
//   margin: 1,
//   color: {
//    dark: '#208698',
//    light: '#FFF',
//   },
//  }

//  const qrImage = await QRCode.toString('Hi testing QR code', opts)
/**
 * 获取某个文件的大小（mb）
 * https://stackoverflow.com/questions/42363140/how-to-find-the-size-of-the-file-in-node-js
 * @param {string} fileName 文件名
 */
export function getFileSizeInMegaBytes(fileName) {
  if (fs.existsSync(fileName)) {
    const stats = fs.statSync(fileName);
    const fileSizeInBytes = stats["size"];
    const fileSizeInMegabytes = fileSizeInBytes / 1000000.0;
    return fileSizeInMegabytes;
  }
  return 0;
}

/**
 * 文件大小大于 1MB 则删除该文件
 * @param {string} fileName 文件名
 * @param {number} [megaBytes] 文件大小，默认 1 MB
 */
export function unlinkFileIfSizeOver(fileName, megaBytes = 1) {
  const fileSizeInMegabytes = getFileSizeInMegaBytes(fileName);
  if (fileSizeInMegabytes > megaBytes) {
    fs.unlinkSync(fileName);
  }
}

/**
 * Log function
 * @param {string} str Log string
 * @param {{ prefix?: string; details?: string; logFileName?: string; skip?: boolean}} [options] Extra params
 */
export const log = (
  str,
  { prefix = "", details = "", logFileName = "./app.log", skip } = {},
) => {
  const logPath = path.join(process.cwd(), logFileName);
  const time = new Date().toLocaleString();
  unlinkFileIfSizeOver(logPath, 10);
  fs.appendFileSync(
    logPath,
    `[${time}] ${prefix}${JSON.stringify(`${str}${details && `|${details}`}`)}\n`,
  );
  if (!skip) console.log(`[${time}] ${prefix}${str}`);
};

export const done = (str, { details = "", logFileName, skip } = {}) =>
  log(str, { prefix: "[DONE]", details, logFileName, skip });
export const fail = (str, { details = "", logFileName, skip } = {}) =>
  log(str, { prefix: "[FAIL]", details, logFileName, skip });

/**
 * Transform number-like string to hex output
 * @param {string} str Number-like string to hex output
 * @returns {string}
 */
export const toHex = (str) => str.toString(16).padStart(4, "0");

/**
 * Escape special characters
 * @param {string} str
 * @returns {string}
 */
export const escapeChars = (str) => str.replaceAll(/_/g, "\\_");

/**
 * Transform number-like to number
 * @param {string | number} str Number-like string or number
 * @returns number
 */
export const n = (str) => numeral(str).value() || 0;

/**
 * Transform number-like price to formatted price
 * @param {string | number} str Number-like string or number
 * @returns string
 */
export const f = (str) => numeral(str).format(PRICE);

/**
 * @public
 * @typedef Food
 * @property {string} modifier
 * @property {string} name
 * @property {string} num
 * @property {string} [price] Bill
 */

/**
 * @public
 * @typedef NormalizedFood
 * @property {string} modifier
 * @property {string} name
 * @property {number} num
 * @property {number} [price] Bill
 */

/**
 * @public
 * @typedef BillCustomContent
 * @property {string} address
 * @property {string} createdDate
 * @property {Food[]} foodList
 * @property {boolean} isDelivery
 * @property {string} logo
 * @property {string} remark
 * @property {string} shopName
 * @property {string} statementID
 * @property {string} tableCode
 * @property {string} totalPrice
 * @property {string} [tipsFee]
 * @property {string} [discount]
 * @property {string} [attendant] Onsite
 * @property {string} [customerNum] Onsite
 * @property {string} [city] Takeway or Delivery
 * @property {string} [province] Takeway or Delivery
 * @property {string} [takeawayNo] Takeway
 * @property {string} [deliveryFee] Delivery
 * @property {string} [receiverAdress] Delivery
 * @property {string} [receiverName] Delivery
 * @property {string} [receiverPhone] Delivery
 */

/**
 * @public
 * @typedef OrderCustomContent
 * @property {string} createdDate
 * @property {Food} food
 * @property {boolean} isDelivery
 * @property {string} remark
 * @property {string} statementID
 * @property {string} [attendant] Onsite
 * @property {string} [catalogId] Onsite
 * @property {string} [tableCode] Onsite
 * @property {string | null} [takeawayNo] Takeway or Delivery
 * @property {string | null} [receiverName] Takeway or Delivery
 */

/**
 * @typedef RefundContent
 * @property {string} createdDate
 * @property {Food} food
 * @property {string} attendant Onsite
 * @property {string} tableCode Onsite
 */
/**
 * @typedef ChefContent
 * @property {string} attendant
 * @property {string} createdDate
 * @property {Food} food
 * @property {string} attendant Onsite
 * @property {string} catalogId
 * @property {boolean} isDelivery
 * @property {string} statementID
 * @property {string} tableCode Onsite
 */

/**
 * @public
 * @typedef RevenueAnalysisContent
 * @property {string} address
 * @property {string} startDate
 * @property {string} endDate
 * @property {string} logo
 * @property {string} shopName
 * @property {number} totalAmount
 * @property {number} totalOnlinePaymentAmount
 * @property {number} totalCashPaymentAmount
 * @property {number} totalCreditCardAmount
 * @property {number} totalCreditTransactionAmount
 * @property {number} totalDeliveryAmount
 * @property {number} totalDeliveryOrders
 * @property {number} totalDiningInAmount
 * @property {number} totalDiningInOrders
 * @property {number} totalOrders
 * @property {number} totalPersonalTransferAmount
 * @property {number} totalStaffFreeAmount
 * @property {number} totalTakeawayAmount
 * @property {number} totalTakeawayOrders
 */

/**
 * @public
 * @typedef ToPrintBillContent
 * @property {BillCustomContent} customerContent
 * @property {"Network" | "USB"} hardwareType
 * @property {string} [ip]
 * @property {string} [vid]
 * @property {string} [pid]
 */

/**
 * @public
 * @typedef ToPrintOrderContent
 * @property {OrderCustomContent} chefContent
 * @property {"Network" | "USB"} hardwareType
 * @property {string} [ip]
 * @property {string} [vid]
 * @property {string} [pid]
 */

/**
 * @public
 * @typedef ToPrintRefundContent
 * @property {RefundContent} refundContent
 * @property {"Network" | "USB"} hardwareType
 * @property {string} [ip]
 * @property {string} [vid]
 * @property {string} [pid]
 */

/**
 * @public
 * @typedef ToPrintRevenueAnalysisContent
 * @property {RevenueAnalysisContent} revenueAnalysis
 * @property {"Network" | "USB"} hardwareType
 * @property {string} [ip]
 * @property {string} [vid]
 * @property {string} [pid]
 */
/**
 * @public
 * @typedef ToPrintChefContent
 * @property {ChefContent} chefContent
 * @property {"Network" | "USB"} hardwareType
 * @property {string} [ip]
 * @property {string} [vid]
 * @property {string} [pid]
 */

/**
 * Build bill print content
 * @param {BillCustomContent} billCustomContent
 */
export const buildBill = (billCustomContent, data) => {
  const {
    isDelivery,
    takeawayNo,
    address,
    shopName,
    attendant,
    deliveryFee,
    tipsFee,
    discount,
    totalPrice,
    foodList,
    createdDate,
    statementID,
    remark,
    tableCode,
    receiverAdress,
    receiverName,
    receiverPhone,
  } = billCustomContent;

  const isTakeaway = !!takeawayNo;

  const PINNo = `PIN No P051168274J`;
  const VATNo = `VAT No 0101721X`;
  const TelNo = `Tel 0722530204`;
  const PoBox = "Nairobi-76494";
  const myAddie = address.split(",");
  const mA = `${myAddie[0]}, ${myAddie[1]}, ${myAddie[2]}`;

  const HEADER = `\n-\n"${shopName}\n-\n${mA}\n${PINNo}\n${VATNo}\n${TelNo}\n${PoBox}\n-\n`;

  let SUB_HEADER = "";
  if (!isDelivery && !isTakeaway) {
    // Onsite - 堂食
    SUB_HEADER = `"^TABLE ${tableCode}\n-\n`;
  } else if (isTakeaway) {
    // Takeway - 自取
    SUB_HEADER = `"^TAKEWAY NO. ${takeawayNo}\n-\n`;
  } else if (isDelivery) {
    // Delivery - 外卖
    SUB_HEADER = `"^DELIVERY\n-\n`;
  }

  const deliveryFeeMd = deliveryFee ? `Delivery Fee | "^${deliveryFee}\n` : "";
  const tipsFeeMd = tipsFee ? `^Tips | "^${tipsFee}\n` : "";
  const discountMd = discount ? `^Discount | "^${discount}\n` : "";
  /** @type {NormalizedFood[]} */
  const normalizedFoodList = [];
  foodList.forEach((food) => {
    const normalizedFood = normalizedFoodList.find(
      (record) =>
        record.name === food.name && record.modifier === food.modifier,
    );
    if (normalizedFood) {
      normalizedFood.num += n(food.num);
    } else {
      normalizedFoodList.push({
        ...food,
        num: n(food.num),
        price: n(food.price),
      });
    }
  });
  // console.log("norm =>" , normalizedFoodList)
  const FOOD_TABLE = `|"Name | "Qty | "Price | "Total|\n-
${normalizedFoodList.map(({ name, modifier, num, price }) => `|${name} |\n${modifier ? `|[${modifier}] |\n` : ""}|| ${num} | ${f(price)} | "${f(n(num) * n(price))}|`).join("\n")}
-\n${deliveryFeeMd}${tipsFeeMd}${discountMd}^TOTAL | "^${totalPrice}\n-\n`;

  const statementIDMd = statementID ? `Order No: |${statementID}\n` : "";
  const attendantMd = attendant
    ? `Attendant: |${escapeChars(attendant)}\n`
    : "";
  const createdDateMd = createdDate ? `Date Time: |${createdDate}\n` : "";
  const receiverNameMd = receiverName
    ? `Receiver: |${escapeChars(receiverName)}\n`
    : "";
  const receiverPhoneMd = receiverPhone ? `Phone No.: |${receiverPhone}\n` : "";
  const receiverAdressMd = receiverAdress
    ? `Address: |${receiverAdress}\n`
    : "";
  const remarkMd = remark ? `Remark: |${remark}\n` : "";
  const itemValue = `Taxable: | "${parseFloat(parseFloat(totalPrice.replace(/,/g, "")) / 1.23).toFixed(2)}\n`;
  const vatValue = `VAT 16%: | "${parseFloat(0.16 * (parseFloat(totalPrice.replace(/,/g, "")) / 1.23)).toFixed(2)}\n`;
  const serviceCharge = `SC 5%: | "${parseFloat(0.05 * (parseFloat(totalPrice.replace(/,/g, "")) / 1.23)).toFixed(2)}\n`;
  const trainingLevy = `CTL 2%: | "${parseFloat(0.02 * (parseFloat(totalPrice.replace(/,/g, "")) / 1.23)).toFixed(2)}\n`;
  let FOOTER = ``;
  if (data) {
    const {
      status,
      traderSystemInvoiceNumber,
      controlCode,
      qrCode,
      serialNo,
      invoiceType,
    } = data;
    const cuHeader = qrCode ? `"Control Unit Info` : "";
    const receiptType = invoiceType ? `"${invoiceType}` : "";
    const cuSerialNo = serialNo ? `Cu Serial No: |${serialNo}` : "";
    const cuInvoiceNo = controlCode ? `Cu Invoice No: |${controlCode} ` : "";
    FOOTER = `{w:10,*}\n${itemValue}${vatValue}${trainingLevy}${serviceCharge}${attendantMd}${createdDateMd}${statementIDMd}${receiverNameMd}${receiverPhoneMd}${receiverAdressMd}${remarkMd}{w:auto}\n-\n ^${cuHeader}\n\n${invoiceType}\n\n{code:${qrCode}; option:qrcode,8,M}\n\n${cuSerialNo}\n${cuInvoiceNo}\n-\n\n`;
  } else {
    FOOTER = `{w:10,*}\n${itemValue}${vatValue}${trainingLevy}${serviceCharge}${attendantMd}${createdDateMd}${statementIDMd}${receiverNameMd}${receiverPhoneMd}${receiverAdressMd}${remarkMd}{w:auto}\n`;
  }

  return HEADER + SUB_HEADER + FOOD_TABLE + FOOTER;
};

// Add NEW function for ASCII-only printers
export const buildBillASCII = (billCustomContent, data) => {
  const {
    isDelivery,
    takeawayNo,
    address,
    shopName,
    attendant,
    deliveryFee,
    tipsFee,
    discount,
    totalPrice,
    foodList,
    createdDate,
    statementID,
    remark,
    tableCode,
    receiverAdress,
    receiverName,
    receiverPhone,
  } = billCustomContent;

  const isTakeaway = !!takeawayNo;
  const PINNo = `PIN No P051168274J`;
  const VATNo = `VAT No 0101721X`;
  const TelNo = `Tel 0722530204`;
  const PoBox = "Nairobi-76494";
  const myAddie = address.split(",");
  const mA = `${myAddie[0]}, ${myAddie[1]}, ${myAddie[2]}`;

  const line = "-".repeat(48) + "\n";
  const center = (text) =>
    " ".repeat(Math.max(0, Math.floor((48 - text.length) / 2))) + text;
  const padRight = (str, width) =>
    (str + " ".repeat(width)).substring(0, width);

  // HEADER
  let output = "\n" + line;
  output += center(shopName) + "\n";
  output += line;
  output += mA + "\n";
  output += PINNo + "\n";
  output += VATNo + "\n";
  output += TelNo + "\n";
  output += PoBox + "\n";
  output += line;

  // SUB HEADER
  if (!isDelivery && !isTakeaway) {
    output += center(`TABLE ${tableCode}`) + "\n";
  } else if (isTakeaway) {
    output += center(`TAKEWAY NO. ${takeawayNo}`) + "\n";
  } else if (isDelivery) {
    output += center(`DELIVERY`) + "\n";
  }
  output += line;

  // Normalize food list (same logic as your original)
  const normalizedFoodList = [];
  foodList.forEach((food) => {
    const normalizedFood = normalizedFoodList.find(
      (record) =>
        record.name === food.name && record.modifier === food.modifier,
    );
    if (normalizedFood) {
      normalizedFood.num += n(food.num);
    } else {
      normalizedFoodList.push({
        ...food,
        num: n(food.num),
        price: n(food.price),
      });
    }
  });

  // FOOD TABLE
  output +=
    padRight("Name", 24) +
    padRight("Qty", 6) +
    padRight("Price", 9) +
    padRight("Total", 9) +
    "\n";
  output += line;

  normalizedFoodList.forEach(({ name, modifier, num, price }) => {
    const total = f(n(num) * n(price));
    output += padRight(name.substring(0, 24), 24);
    output += padRight(num.toString(), 6);
    output += padRight(f(price), 9);
    output += padRight(total, 9) + "\n";

    if (modifier) {
      output += `  [${modifier}]\n`;
    }
  });

  output += line;

  // Fees & Discounts
  if (deliveryFee)
    output += padRight("Delivery Fee", 39) + padRight(deliveryFee, 9) + "\n";
  if (tipsFee) output += padRight("Tips", 39) + padRight(tipsFee, 9) + "\n";
  if (discount)
    output += padRight("Discount", 39) + padRight(discount, 9) + "\n";

  output += padRight("TOTAL", 39) + padRight(totalPrice, 9) + "\n";
  output += line;

  // Tax breakdown
  const taxable = parseFloat(
    parseFloat(totalPrice.replace(/,/g, "")) / 1.23,
  ).toFixed(2);
  const vat = parseFloat(
    0.16 * (parseFloat(totalPrice.replace(/,/g, "")) / 1.23),
  ).toFixed(2);
  const sc = parseFloat(
    0.05 * (parseFloat(totalPrice.replace(/,/g, "")) / 1.23),
  ).toFixed(2);
  const ctl = parseFloat(
    0.02 * (parseFloat(totalPrice.replace(/,/g, "")) / 1.23),
  ).toFixed(2);

  output += padRight("Taxable:", 39) + padRight(taxable, 9) + "\n";
  output += padRight("VAT 16%:", 39) + padRight(vat, 9) + "\n";
  output += padRight("SC 5%:", 39) + padRight(sc, 9) + "\n";
  output += padRight("CTL 2%:", 39) + padRight(ctl, 9) + "\n";
  output += line;

  // FOOTER
  if (attendant) output += `Attendant: ${escapeChars(attendant)}\n`;
  if (createdDate) output += `Date Time: ${createdDate}\n`;
  if (statementID) output += `Order No: ${statementID}\n`;
  if (receiverName) output += `Receiver: ${escapeChars(receiverName)}\n`;
  if (receiverPhone) output += `Phone No.: ${receiverPhone}\n`;
  if (receiverAdress) output += `Address: ${receiverAdress}\n`;
  if (remark) output += `Remark: ${remark}\n`;

  // Control Unit Info (no QR code in ASCII mode)
  if (data) {
    const { controlCode, qrCode, serialNo, invoiceType } = data;
    if (qrCode) {
      output += "\n" + center("Control Unit Info") + "\n\n";
      if (invoiceType) output += center(invoiceType) + "\n";
      output += center("QR Code URL:") + "\n";
      output += center(qrCode.substring(0, 48)) + "\n";
      if (serialNo) output += `Cu Serial No: ${serialNo}\n`;
      if (controlCode) output += `Cu Invoice No: ${controlCode}\n`;
      output += line;
    }
  }

  output += "\n" + center("END OF RECEIPT") + "\n\n";

  output += "\n"; // Paper feed

  return output;
};

/**
 * Build order print content
 * @param {OrderCustomContent} orderCustomContent
 */
/**
 * Build order print parent content
 * @param {ToPrintChefContent} chefContent
 */
//orderCustomContent
export const buildOrder = (chefContent) => {
  // let orderList = [];

  // const { isDelivery, takeawayNo, tableCode, food, attendant, createdDate, statementID, receiverName, remark } = orderCustomContent
  const {
    isDelivery,
    takeawayNo,
    tableCode,
    attendant,
    createdDate,
    statementID,
    receiverName,
    remark,
  } = chefContent[0];
  const isTakeaway = !!takeawayNo;
  // console.log(chefContent)

  const myFood = [];
  chefContent.map((a) =>
    myFood.push({
      name: a.food.name,
      num: n(a.food.num),
    }),
  );

  //  console.log("myFood => ",myFood)

  let SUB_HEADER = "";
  if (!isDelivery && !isTakeaway) {
    // Onsite - 堂食
    SUB_HEADER = `"^TABLE ${tableCode}\n-\n`;
  } else if (isTakeaway) {
    // Takeway - 自取
    SUB_HEADER = `"^TAKEWAY NO. ${takeawayNo}\n-\n`;
  } else if (isDelivery) {
    // Delivery - 外卖
    SUB_HEADER = `"^DELIVERY\n-\n`;
  }

  // const  sol = myFood.map(({ name, num }) => `|"^${name} | "^${num} |`).join('\n-\n')

  //  console.log(sol)

  const MYFOOD_TABLE = `{w:10,*}\n|Name | Qty |\n-\n${myFood
    .map(({ name, num }) => `|^${name} | ^${num} | \n{w:auto}\n-\n`)
    .toString()
    .replaceAll(",", "")}`;

  // console.log("MY TABLE",MYFOOD_TABLE)
  // console.log("MY HEADER",SUB_HEADER)

  // const FOOD_TABLE = `{w:6,*}\n|Qty |Name |\n-\n|^^^${food.num} |^^^${food.name} |${food.modifier ? `\n||^^^[${food.modifier}] |` : ''}\n{w:auto}\n-\n`

  const statementIDMd = statementID ? `Order No: |${statementID}\n` : "";
  const attendantMd = attendant
    ? `Attendant: |${escapeChars(attendant)}\n`
    : "";
  const createdDateMd = createdDate ? `Date Time: |${createdDate}\n` : "";
  const receiverNameMd = receiverName
    ? `Receiver: |${escapeChars(receiverName)}\n`
    : "";
  const remarkMd = remark ? `Remark: |${remark}\n` : "";
  const FOOTER = `{w:10,*}\n${statementIDMd}${attendantMd}${createdDateMd}${receiverNameMd}${remarkMd}{w:auto}\n-\n`;

  return SUB_HEADER + MYFOOD_TABLE + FOOTER;
};

export const buildOrderASCII = (chefContent) => {
  const {
    isDelivery,
    takeawayNo,
    tableCode,
    attendant,
    createdDate,
    statementID,
    receiverName,
    remark,
  } = chefContent[0];

  const isTakeaway = !!takeawayNo;

  const myFood = [];
  chefContent.map((a) =>
    myFood.push({
      name: a.food.name,
      num: n(a.food.num),
    }),
  );

  const line = "=".repeat(48) + "\n";
  const thinLine = "-".repeat(48) + "\n";
  const center = (text) =>
    " ".repeat(Math.max(0, Math.floor((48 - text.length) / 2))) + text;
  const padRight = (str, width) =>
    (str + " ".repeat(width)).substring(0, width);

  let output = "\n\n";

  // LARGE HEADER - Table/Takeaway/Delivery
  output += line;
  if (!isDelivery && !isTakeaway) {
    output += center("*** TABLE ***") + "\n";
    output += center(`*** ${tableCode} ***`) + "\n";
  } else if (isTakeaway) {
    output += center("*** TAKEAWAY ***") + "\n";
    output += center(`*** NO. ${takeawayNo} ***`) + "\n";
  } else if (isDelivery) {
    output += center("*** DELIVERY ***") + "\n";
  }
  output += line;
  output += "\n";

  // FOOD ITEMS - Larger emphasis
  myFood.forEach(({ name, num }) => {
    // Item name in caps with quantity
    output += `>>> ${name.toUpperCase()}\n`;
    output += `    QTY: ${num}x\n`;
    output += thinLine;
  });

  output += "\n";
  output += line;

  // FOOTER INFO
  if (statementID) output += `Order #: ${statementID}\n`;
  if (createdDate) output += `Time: ${createdDate}\n`;
  if (attendant) output += `Server: ${escapeChars(attendant)}\n`;
  if (receiverName) output += `For: ${escapeChars(receiverName)}\n`;
  if (remark) {
    output += "\n";
    output += `NOTE: ${remark}\n`;
  }
  output += line;

  output += "\n\n\n"; // Paper feed

  return output;
};

/**
 * Build refund print content
 * @param {RefundContent} refundContent
 */
export const buildRefund = (refundContent) => {
  const { tableCode, food, attendant, createdDate } = refundContent;

  let SUB_HEADER = "";
  // Onsite - 堂食
  SUB_HEADER = `"^[REFUND]TABLE ${tableCode}\n-\n`;

  const FOOD_TABLE = `{w:6,*}\n|Qty |Name |\n-\n|^^^${food.num} |^^^[REFUND]${food.name} |${food.modifier ? `\n||^^^[${food.modifier}] |` : ""}\n{w:auto}\n-\n`;

  const attendantMd = attendant
    ? `Attendant: |${escapeChars(attendant)}\n`
    : "";
  const createdDateMd = createdDate ? `Date Time: |${createdDate}\n` : "";
  const FOOTER = `{w:10,*}\n${attendantMd}${createdDateMd}{w:auto}\n-\n`;

  return SUB_HEADER + FOOD_TABLE + FOOTER;
};

/**
 * Build receipt revenue analysis content
 * @param {RevenueAnalysisContent} revenueAnalysisContent
 */
export const buildRevenueAnalysis = (revenueAnalysisContent) => {
  const {
    startDate,
    endDate,
    shopName,
    totalAmount,
    totalCashPaymentAmount,
    totalOnlinePaymentAmount,
    totalCreditCardAmount,
    totalCreditTransactionAmount,
    totalDeliveryAmount,
    totalDeliveryOrders,
    totalDiningInAmount,
    totalDiningInOrders,
    totalOrders,
    totalPersonalTransferAmount,
    totalStaffFreeAmount,
    totalTakeawayAmount,
    totalTakeawayOrders,
  } = revenueAnalysisContent;

  const date = new Date().toISOString().replace("T", " ").substring(0, 19);

  const avg = f(totalAmount / totalOrders || 0);

  const HEADER = `"^${shopName}\n
            ^Revenue Report\n
         ${startDate.split("T")[0]} ${startDate.split("T")[1].split("+")[0]} - ${endDate.split("T")[0]} ${endDate.split("T")[1].split("+")[0]}"`;

  const PRINT_DATE_TIME = `\n\n\n Date: ${date.split(" ")[0]} |  Time: ${date.split(" ")[1]}\n-\n `;

  const TOTALS = `\n Total Amount | ${totalAmount} \n\n Total Orders | ${totalOrders} \n-\n`;

  const ORDER_TYPE_REPORT = `\n ^Order Type Report 
    Dining in Amount | ${totalDiningInAmount}
    Dining in Orders | ${totalDiningInOrders} 
    Takeaway Amount | ${totalTakeawayAmount}
    Takeaway Orders | ${totalTakeawayOrders} 
    Delivery Amount | ${totalDeliveryAmount}
    Delivery Orders | ${totalDeliveryOrders}
    -\n`;

  const PAYMENT_TYPE_REPORT = `\n ^Payment Type Report
    Online Payment | ${totalOnlinePaymentAmount}
    Cash | ${totalCashPaymentAmount}
    Credit Card | ${totalCreditCardAmount}
    Personal Transfer | ${totalPersonalTransferAmount}
    Credit Transaction | ${totalCreditTransactionAmount}
    Staff Free | ${totalStaffFreeAmount}
    -\n`;

  const AVERAGES_PER_ORDER = `\n ^Averages Per Order 
   \n\n  Total Amount | ${avg} \n\n`;

  return (
    HEADER +
    PRINT_DATE_TIME +
    TOTALS +
    ORDER_TYPE_REPORT +
    PAYMENT_TYPE_REPORT +
    AVERAGES_PER_ORDER
  );
};

/**
 * Sleep for n ms
 * @param {number} ms
 * @returns {Promise<NodeJS.Timeout>}
 */
export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Get package.json as JSON
 * @returns {Object} Contents of package.json
 */
export function getPackageJson() {
  const currentPath = path.dirname(fileURLToPath(import.meta.url));
  const packageJsonPath = path.resolve(currentPath, "../package.json");
  return JSON.parse(fs.readFileSync(packageJsonPath, "utf8"));
}

export class IPListener {
  /**
   * Listening ip list
   * @type {string[]}
   */
  ipList = [];

  /**
   * Ping interval ms
   */
  timeout = 10 * 1000;

  /**
   * Listen to ip list and log failed cases
   */
  listener = () => {
    if (this.ipList.length) {
      this.ipList.forEach((ip) => {
        ping.sys.probe(ip, (isAlive) => {
          if (!isAlive)
            fail(`IP:${ip} cannot ping(无法连接).`, {
              logFileName: "ping.log",
            });
        });
      });
    }
  };

  /**
   * Push an ip to the list
   * @param {string} ip
   */
  push = (ip) => {
    if (!this.ipList.includes(ip)) {
      this.ipList.push(ip);
      if (this.interval) clearInterval(this.interval);
      this.interval = setInterval(this.listener, this.timeout);
    }
  };
}

export class TaskQueue {
  /**
   * Queueing printing task list
   * @type {string[]}
   */
  taskList = [];

  /**
   * Push a new session id to the task list
   * @param {string} newSession New session id
   */
  push = (newSession) => {
    this.taskList.push(newSession);
  };

  /**
   * Start next task
   */
  next = () => {
    if (fs.existsSync(SESSION_PATH)) {
      if (this.taskList.length) {
        fs.writeFileSync(SESSION_PATH, this.taskList.shift());
      } else {
        fs.unlinkSync(SESSION_PATH);
      }
    }
  };

  /**
   * Get the current session
   * @returns {string} session
   */
  getSession = () => {
    if (fs.existsSync(SESSION_PATH)) {
      return fs.readFileSync(SESSION_PATH, "utf8");
    } else {
      return "";
    }
  };

  /**
   * Set the current session locally
   * @param {string} session Current session
   */
  setSession = (session) => {
    if (typeof session === "string" && session.length)
      fs.writeFileSync(SESSION_PATH, session);
  };
}
