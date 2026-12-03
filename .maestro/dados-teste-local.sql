-- Dados que os fluxos do Maestro procuram, para rodar contra o Supabase LOCAL (ambiente de teste).
-- Não faz parte do seed.sql do grupo: só é carregado por quem vai rodar o Maestro.
-- Pode rodar mais de uma vez (não duplica nada). Como carregar: veja .maestro/README.md.
do $$
declare
    v_unidade bigint;
    v_prof    bigint;
begin
    select id into v_unidade from public.unidade_saude where nome = 'ESF da Luz';
    if v_unidade is null then
        insert into public.unidade_saude (id, nome, endereco, telefone)
        values ((select coalesce(max(id), 0) + 1 from public.unidade_saude),
                'ESF da Luz', 'Rua da Luz, 10 - Centro', '(46) 3536-2000')
        returning id into v_unidade;
    end if;

    select id into v_prof from public.profissional where nome = 'Murilo de Araújo';
    if v_prof is null then
        insert into public.profissional (id, nome, especialidade, unidade_saude_id, registro_conselho)
        values ((select coalesce(max(id), 0) + 1 from public.profissional),
                'Murilo de Araújo', 'Dentista', v_unidade, 'TESTE-MAESTRO')
        returning id into v_prof;
    end if;

    -- Grade de todos os dias da semana, 08:00 às 12:00, a cada 30 minutos,
    -- para os testes sempre acharem horário livre a partir de amanhã.
    insert into public.grade_atendimento
        (unidade_saude_id, profissional_id, dia_semana, hora_inicio, hora_fim, intervalo_minutos, ativo)
    select v_unidade, v_prof, d, time '08:00', time '12:00', 30, true
    from generate_series(0, 6) as d
    where not exists (
        select 1 from public.grade_atendimento g
        where g.profissional_id = v_prof and g.dia_semana = d and g.hora_inicio = time '08:00'
    );
end;
$$;
