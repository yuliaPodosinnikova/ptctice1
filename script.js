// Список материалов
let materials_list = [
  { id: 1, name: "Газобетонный блок D500", category: "Стены", unit: "м³", qty: 42.5, price: 5678 },
  { id: 2, name: "Клей для газобетона, 25 кг", category: "Стены", unit: "меш.", qty: 67, price: 485 },
  { id: 3, name: "Арматура А500С, Ø12 мм", category: "Фундамент", unit: "т", qty: 1.4, price: 6767 },
  { id: 4, name: "Бетон М300", category: "Фундамент", unit: "м³", qty: 28, price: 5252 },
  { id: 5, name: "Утеплитель минеральный, 100 мм", category: "Кровля", unit: "уп.", qty: 34, price: 4242 },

];

let category_options = ["Стены", "Фундамент", "Кровля", "Проемы", "Отделка", "Инженерия"];
let unit_options = ["м³", "м²", "т", "кг", "шт.", "меш.", "уп.", "пог. м"];
let next_id = 8;

function format_rubles(number_value) {
  let rounded = Math.round(number_value);
  let formatted = rounded.toLocaleString("ru-RU");
  return formatted + " ₽";
}

function build_category_select(item) {
  let html = '<select onchange="change_material_field(' + item.id + ', \'category\', this.value)">';

  for (let i = 0; i < category_options.length; i++) {
    let option_name = category_options[i];
    let selected_attr = "";

    if (option_name === item.category) {
      selected_attr = " selected";
    }

    html = html + '<option value="' + option_name + '"' + selected_attr + '>' + option_name + '</option>';
  }

  html = html + "</select>";
  return html;
}

function build_unit_select(item) {
  let html = '<select onchange="change_material_field(' + item.id + ', \'unit\', this.value)">';

  for (let i = 0; i < unit_options.length; i++) {
    let option_name = unit_options[i];
    let selected_attr = "";

    if (option_name === item.unit) {
      selected_attr = " selected";
    }

    html = html + '<option value="' + option_name + '"' + selected_attr + '>' + option_name + '</option>';
  }

  html = html + "</select>";
  return html;
}

function check_material_filters(item, search_text, selected_category) {
  let item_name_lower = item.name.toLowerCase();

  if (search_text !== "" && item_name_lower.indexOf(search_text) === -1) {
    return false;
  }

  if (selected_category !== "ALL" && item.category !== selected_category) {
    return false;
  }

  return true;
}

function render_materials_table() {
  let tbody = document.getElementById("materials-tbody");
  let search_input = document.getElementById("search-input");
  let category_filter = document.getElementById("category-filter");

  let search_text = search_input.value.toLowerCase().trim();
  let selected_category = category_filter.value;

  tbody.innerHTML = "";

  let materials_sum = 0;
  let visible_count = 0;

  for (let i = 0; i < materials_list.length; i++) {
    let item = materials_list[i];
    let row_sum = item.qty * item.price;
    materials_sum = materials_sum + row_sum;

    let is_visible = check_material_filters(item, search_text, selected_category);
    if (!is_visible) {
      continue;
    }

    visible_count = visible_count + 1;

    let row_number = i + 1;
    let row_number_text = String(row_number);
    if (row_number < 10) {
      row_number_text = "0" + row_number;
    }

    let category_select_html = build_category_select(item);
    let unit_select_html = build_unit_select(item);

    let tr = document.createElement("tr");
    tr.innerHTML =
      '<td class="row-index">' + row_number_text + '</td>' +
      '<td><input type="text" class="input-name" value="' + item.name + '" onchange="change_material_field(' + item.id + ', \'name\', this.value)"></td>' +
      '<td>' + category_select_html + '</td>' +
      '<td>' + unit_select_html + '</td>' +
      '<td><input type="number" class="input-qty" value="' + item.qty + '" min="0" step="any" onchange="change_number_field(' + item.id + ', \'qty\', this.value)"></td>' +
      '<td><input type="number" class="input-price" value="' + item.price + '" min="0" step="any" onchange="change_number_field(' + item.id + ', \'price\', this.value)"></td>' +
      '<td class="cell-sum">' + format_rubles(row_sum) + '</td>' +
      '<td><button type="button" class="btn-delete" onclick="delete_material(' + item.id + ')" title="Удалить"><i class="fa-solid fa-trash-can"></i></button></td>';

    tbody.appendChild(tr);
  }

  return {
    materials_sum: materials_sum,
    visible_count: visible_count
  };
}

function calculate_totals(materials_sum) {
  let reserve_range = document.getElementById("reserve-range");
  let vat_toggle = document.getElementById("vat-toggle");

  let reserve_percent = Number(reserve_range.value);
  if (isNaN(reserve_percent)) {
    reserve_percent = 0;
  }

  let include_vat = vat_toggle.checked;
  let reserve_sum = materials_sum * (reserve_percent / 100);
  let sum_with_reserve = materials_sum + reserve_sum;

  let vat_sum = 0;
  if (include_vat) {
    vat_sum = sum_with_reserve * 0.20;
  }

  let final_total = sum_with_reserve + vat_sum;

  return {
    reserve_percent: reserve_percent,
    reserve_sum: reserve_sum,
    vat_sum: vat_sum,
    final_total: final_total,
    include_vat: include_vat
  };
}

function update_screen_totals(table_info, totals) {
  let vat_status_text = "без НДС";
  if (totals.include_vat) {
    vat_status_text = "с учётом НДС";
  }

  document.getElementById("positions-count").textContent = table_info.visible_count;
  document.getElementById("materials-only-sum").textContent = format_rubles(table_info.materials_sum);
  document.getElementById("kpi-reserve-text").textContent = totals.reserve_percent + "%";
  document.getElementById("reserve-only-sum").textContent = format_rubles(totals.reserve_sum);
  document.getElementById("final-total-kpi").textContent = format_rubles(totals.final_total);
  document.getElementById("kpi-vat-text").textContent = vat_status_text;

  document.getElementById("reserve-badge").textContent = totals.reserve_percent + "%";
  document.getElementById("summary-materials").textContent = format_rubles(table_info.materials_sum);
  document.getElementById("summary-reserve-percent").textContent = totals.reserve_percent + "%";
  document.getElementById("summary-reserve").textContent = format_rubles(totals.reserve_sum);

  let vat_row = document.getElementById("summary-vat-row");
  if (totals.include_vat) {
    vat_row.style.display = "flex";
    document.getElementById("summary-vat").textContent = format_rubles(totals.vat_sum);
  } else {
    vat_row.style.display = "none";
  }

  document.getElementById("summary-vat-sub").textContent = vat_status_text;
  document.getElementById("summary-final-total").textContent = format_rubles(totals.final_total);
}

function refresh_calculator() {
  let table_info = render_materials_table();
  let totals = calculate_totals(table_info.materials_sum);
  update_screen_totals(table_info, totals);
}

function change_material_field(item_id, field_name, new_value) {
  for (let i = 0; i < materials_list.length; i++) {
    if (materials_list[i].id === item_id) {
      materials_list[i][field_name] = new_value;
      break;
    }
  }
  refresh_calculator();
}

function change_number_field(item_id, field_name, raw_value) {
  let num = Number(raw_value);
  if (isNaN(num) || num < 0) {
    num = 0;
  }
  change_material_field(item_id, field_name, num);
}

function delete_material(item_id) {
  let updated_list = [];

  for (let i = 0; i < materials_list.length; i++) {
    if (materials_list[i].id !== item_id) {
      updated_list.push(materials_list[i]);
    }
  }

  materials_list = updated_list;
  refresh_calculator();
}

function add_new_material() {
  let new_item = {
    id: next_id,
    name: "Новый материал",
    category: "Стены",
    unit: "шт.",
    qty: 1,
    price: 1000
  };

  next_id = next_id + 1;
  materials_list.push(new_item);
  refresh_calculator();
}

function update_search_icon() {
  let search_input = document.getElementById("search-input");
  let search_box = document.getElementById("search-box");
  let text = search_input.value.trim();

  if (text.length > 0) {
    search_box.classList.add("has-text");
  } else {
    search_box.classList.remove("has-text");
  }
}

function build_excel_rows() {
  let project_name = document.getElementById("project-name-input").value.trim();
  if (project_name === "") {
    project_name = "Смета";
  }

  let house_area = document.getElementById("house-area-input").value;
  if (house_area === "") {
    house_area = "0";
  }

  let reserve_percent = Number(document.getElementById("reserve-range").value);
  if (isNaN(reserve_percent)) {
    reserve_percent = 0;
  }

  let include_vat = document.getElementById("vat-toggle").checked;
  let vat_label = "Нет";
  if (include_vat) {
    vat_label = "Да (20%)";
  }

  let rows = [];
  rows.push(["Проект", project_name]);
  rows.push(["Площадь дома", house_area + " м²"]);
  rows.push(["Запас материалов", reserve_percent + "%"]);
  rows.push(["Учитывать НДС", vat_label]);
  rows.push([]);
  rows.push(["№", "Наименование", "Категория", "Ед. изм.", "Кол-во", "Цена, руб.", "Сумма, руб."]);

  let materials_sum = 0;

  for (let i = 0; i < materials_list.length; i++) {
    let item = materials_list[i];
    let row_sum = item.qty * item.price;
    materials_sum = materials_sum + row_sum;

    rows.push([
      i + 1,
      item.name,
      item.category,
      item.unit,
      item.qty,
      item.price,
      row_sum
    ]);
  }

  let reserve_sum = materials_sum * (reserve_percent / 100);
  let sum_with_reserve = materials_sum + reserve_sum;
  let vat_sum = 0;
  if (include_vat) {
    vat_sum = sum_with_reserve * 0.20;
  }
  let final_total = sum_with_reserve + vat_sum;

  rows.push([]);
  rows.push(["", "", "", "", "", "Материалы", materials_sum]);
  rows.push(["", "", "", "", "", "Запас (" + reserve_percent + "%)", reserve_sum]);

  if (include_vat) {
    rows.push(["", "", "", "", "", "НДС (20%)", vat_sum]);
  }

  rows.push(["", "", "", "", "", "Итого к оплате", final_total]);

  return {
    rows: rows,
    project_name: project_name
  };
}

function export_to_excel() {
  let excel_data = build_excel_rows();
  let worksheet = XLSX.utils.aoa_to_sheet(excel_data.rows);
  let workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "Смета");
  XLSX.writeFile(workbook, excel_data.project_name + "_Смета.xlsx");
}

document.getElementById("add-material-btn").addEventListener("click", add_new_material);

document.getElementById("search-input").addEventListener("input", function () {
  update_search_icon();
  refresh_calculator();
});

document.getElementById("category-filter").addEventListener("change", refresh_calculator);
document.getElementById("reserve-range").addEventListener("input", refresh_calculator);
document.getElementById("vat-toggle").addEventListener("change", refresh_calculator);
document.getElementById("export-btn").addEventListener("click", export_to_excel);

refresh_calculator();