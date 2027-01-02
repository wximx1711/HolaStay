ALTER TABLE external_listings
 ADD COLUMN description varchar(2000),
 ADD COLUMN size_m2 numeric(7,2) CHECK(size_m2 > 0),
 ADD COLUMN deposit_vnd bigint CHECK(deposit_vnd BETWEEN 0 AND 1000000000);
