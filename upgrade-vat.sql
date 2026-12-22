alter table businesses add column if not exists address text, add column if not exists vat_no text;
alter table customers add column if not exists address text, add column if not exists vat_no text;
alter table invoices add column if not exists qty numeric(10,2) not null default 1, add column if not exists vat numeric(12,2) not null default 0;
