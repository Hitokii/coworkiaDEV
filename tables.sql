CREATE SCHEMA IF NOT EXISTS coworkia;
SET search_path TO coworkia;

CREATE TABLE "user"(
     id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
    email varchar(255),
    is_admin boolean NOT NULL,
    name varchar(255),
    username varchar(255),
    password_hash varchar(255) ,
    PRIMARY KEY(id) 
);

CREATE TABLE zone(
     id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
    name varchar(255),
    capacity double precision,
    description varchar(255),
    equipment character varying[],
    prix double precision,
    prix_par_heure boolean,
    state varchar(255),
    site varchar(255),
    surface real,
    thumbnailurl varchar(255) ,
    PRIMARY KEY(id) 
);


CREATE TABLE reservation(
     id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
    "date" varchar(255),
    statut boolean NOT NULL,
    user_id bigint,
    zone_id bigint,
    date_end timestamp without time zone,
    date_start timestamp without time zone ,
    PRIMARY KEY(id) ,
    CONSTRAINT fk9ykaasvr2p2hsg0plyd9apiyb FOREIGN key(zone_id) REFERENCES zone(id),
    CONSTRAINT fkm4oimk0l1757o9pwavorj6ljg FOREIGN key(user_id) REFERENCES "user"(id) 
);


