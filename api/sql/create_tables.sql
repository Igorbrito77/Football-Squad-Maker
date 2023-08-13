
CREATE TABLE public.jogador (
	id serial4 NOT NULL,
	nome varchar NOT NULL,
	valor int4 NOT NULL,
	foto varchar NULL,
	CONSTRAINT jogador_pkey PRIMARY KEY (id)
);

