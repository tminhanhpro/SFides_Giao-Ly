// Bảng riêng của SFides (không có trong app tổng) — gộp vào schema.json
const fs=require('fs');
const p=__dirname+'/../schema.json';
const s=JSON.parse(fs.readFileSync(p,'utf8'));
const t=(cols,extra)=>Object.assign({cols,fks:[],unique:[]},extra||{});
s.pending_actions=t({id:{type:'uuid',default:'gen_random_uuid()'},created_at:{type:'timestamptz',default:'now()'},actor_id:{type:'uuid'},actor_role:{type:'text'},action_type:{type:'text',notnull:true},target_table:{type:'text',notnull:true},target_id:{type:'uuid'},payload:{type:'jsonb'},filter_column:{type:'text'},filter_value:{type:'text'},status:{type:'text',default:"'pending'"},reviewed_by:{type:'uuid'},reviewed_at:{type:'timestamptz'},reject_reason:{type:'text'}});
s.activity_logs=t({id:{type:'uuid',default:'gen_random_uuid()'},created_at:{type:'timestamptz',default:'now()'},actor_id:{type:'uuid'},actor_name:{type:'text'},action_type:{type:'text'},target_table:{type:'text'},target_id:{type:'uuid'},summary:{type:'text'}});
s.thong_bao_noi_bo=t({id:{type:'uuid',default:'gen_random_uuid()'},created_at:{type:'timestamptz',default:'now()'},su_kien_id:{type:'uuid'},thanh_vien_id:{type:'uuid'},tieu_de:{type:'text'},noi_dung:{type:'text'},loai:{type:'text'},created_by:{type:'uuid'},so_nguoi_nhan:{type:'integer',default:'0'}});
s.profiles.cols.password_hash={type:'text'};s.profiles.cols.password_salt={type:'text'};s.profiles.cols.roles={type:'jsonb',default:"'[]'::jsonb"};s.profiles.cols.is_active={type:'boolean',default:'true'};
fs.writeFileSync(p,JSON.stringify(s,null,1));console.log('schema +extra:',Object.keys(s).length,'bảng');

// 4.1 — hồ sơ học viên đầy đủ + gia đình/phụ huynh
'gioi_tinh noi_sinh dia_chi ten_cha sdt_cha ten_me sdt_me ten_giam_ho sdt_giam_ho noi_rua_toi giao_xu_goc'.split(' ').forEach(c=>s.giao_ly_hoc_vien.cols[c]={type:'text'});
s.giao_ly_hoc_vien.cols.ngay_rua_toi={type:'date'};
fs.writeFileSync(p,JSON.stringify(s,null,1));

// 5.4 — cột loại chứng nhận có trong SQL gốc nhưng bị sót khi trích
s.certificate_types.cols.show_sponsor={type:'boolean',default:'false'};s.certificate_types.cols.show_second_person={type:'boolean',default:'false'};
s.certificate_types.cols.is_default={type:'boolean',default:'false'};s.certificate_types.cols.active={type:'boolean',default:'true'};
fs.writeFileSync(p,JSON.stringify(s,null,1));

// 5.1 — Sổ Bộ Bí Tích: thiếu trạng thái mặc định làm đồng bộ lần 2 ghi trùng
const soBo=(ngay)=>{ const cols={id:{type:'uuid',default:'gen_random_uuid()'},created_at:{type:'timestamptz',default:'now()'},status:{type:'text',default:"'active'"},source:{type:'text'},household_member_id:{type:'uuid'},full_name:{type:'text'},saint_name:{type:'text'},gender:{type:'text'},birth_date:{type:'date'},zone:{type:'text'},group_unit:{type:'text'}}; cols[ngay]={type:'date'}; return t(cols); };
s.book_baptisms=soBo('baptism_date');s.book_confirmations=soBo('confirmation_date');
fs.writeFileSync(p,JSON.stringify(s,null,1));
