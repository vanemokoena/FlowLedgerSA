create table businesses (id serial primary key, name text not null, email text unique not null, password_hash text not null);
create table customers (id serial primary key, business_id int not null references businesses, name text not null, phone text not null);
create table invoices (id serial primary key, business_id int not null references businesses, customer_id int not null references customers,
  description text not null, amount numeric(12,2) not null check (amount > 0), issued date not null default current_date, due date not null, paid_on date);
create table expenses (id serial primary key, business_id int not null references businesses, description text not null,
  amount numeric(12,2) not null check (amount > 0), spent_on date not null default current_date);
