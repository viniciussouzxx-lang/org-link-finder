-- Criar tabela de unidades
CREATE TABLE public.units (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    codigo TEXT NOT NULL UNIQUE,
    cidade TEXT NOT NULL,
    estado TEXT NOT NULL,
    endereco TEXT,
    aluguel TEXT,
    coordenador_nome TEXT,
    coordenador_telefone TEXT,
    coordenador_email TEXT,
    gerente_nome TEXT,
    gerente_telefone TEXT,
    gerente_email TEXT,
    universidade TEXT,
    responsavel_calendario TEXT,
    responsavel_rh TEXT,
    responsavel_cap TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.units ENABLE ROW LEVEL SECURITY;

-- Política pública de leitura (qualquer pessoa pode ver as unidades)
CREATE POLICY "Units are viewable by everyone" 
ON public.units 
FOR SELECT 
USING (true);

-- Criar função para atualizar timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Criar trigger para atualização automática de timestamp
CREATE TRIGGER update_units_updated_at
BEFORE UPDATE ON public.units
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();