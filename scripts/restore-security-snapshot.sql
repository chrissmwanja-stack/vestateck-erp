-- READ ONLY. Called only after verify-local-restore.mjs's local/scratch guards.
-- Compare to a REVIEWED baseline, not to an assumed-safe database. Equality is
-- drift evidence, not a claim that the baseline itself is securely configured.
-- No passwords, auth rows, tokens, secret settings or raw function bodies.
begin isolation level repeatable read read only;
set local search_path = pg_catalog;
set local statement_timeout = '120s';
with
namespaces as (
  select oid,nspname,nspowner,nspacl from pg_namespace where nspname in ('public','auth','storage')
),
clients as (
  select oid,rolname from pg_roles where rolname in ('anon','authenticated','service_role')
),
objects as (
  select 'schema'::text as kind,quote_ident(n.nspname) as name,n.nspowner as owner,
    coalesce(n.nspacl,acldefault('n',n.nspowner)) as acl from namespaces n
  union all
  select 'relation:'||c.relkind::text,format('%I.%I',n.nspname,c.relname),c.relowner,
    coalesce(c.relacl,acldefault(case when c.relkind='S' then 'S'::"char" else 'r'::"char" end,c.relowner))
    from pg_class c join namespaces n on n.oid=c.relnamespace where c.relkind in ('r','p','v','m','f','S')
  union all
  select 'function',format('%I.%I(%s)',n.nspname,p.proname,pg_get_function_identity_arguments(p.oid)),p.proowner,
    coalesce(p.proacl,acldefault('f',p.proowner)) from pg_proc p join namespaces n on n.oid=p.pronamespace
  union all
  select 'type',format('%I.%I',n.nspname,t.typname),t.typowner,coalesce(t.typacl,acldefault('T',t.typowner))
    from pg_type t join namespaces n on n.oid=t.typnamespace where t.typtype in ('e','d')
),
acl_rows as (
  select o.kind,o.name,pg_get_userbyid(o.owner) as owner,
    case when a.grantee=0 then 'PUBLIC' else pg_get_userbyid(a.grantee)::text end as grantee,
    pg_get_userbyid(a.grantor) as grantor,a.privilege_type,a.is_grantable
    from objects o cross join lateral aclexplode(o.acl) a
),
column_acl_rows as (
  select format('%I.%I.%I',n.nspname,c.relname,att.attname) as name,
    case when a.grantee=0 then 'PUBLIC' else pg_get_userbyid(a.grantee)::text end as grantee,
    pg_get_userbyid(a.grantor) as grantor,a.privilege_type,a.is_grantable
    from pg_attribute att join pg_class c on c.oid=att.attrelid join namespaces n on n.oid=c.relnamespace
    cross join lateral aclexplode(att.attacl) a where att.attnum>0 and not att.attisdropped
),
relations as (
  select format('%I.%I',n.nspname,c.relname) as name,c.relkind,c.relrowsecurity,c.relforcerowsecurity,
    coalesce((select jsonb_agg(v order by v) from unnest(c.reloptions) v),'[]'::jsonb) as options
    from pg_class c join namespaces n on n.oid=c.relnamespace where c.relkind in ('r','p','v','m','f')
),
policies as (
  select format('%I.%I',n.nspname,c.relname) as relation,p.polname,p.polcmd,p.polpermissive,
    (select jsonb_agg(case when x=0 then 'PUBLIC' else pg_get_userbyid(x)::text end
      order by case when x=0 then 'PUBLIC' else pg_get_userbyid(x)::text end) from unnest(p.polroles) x) as roles,
    pg_get_expr(p.polqual,p.polrelid) as using_expression,pg_get_expr(p.polwithcheck,p.polrelid) as check_expression
    from pg_policy p join pg_class c on c.oid=p.polrelid join namespaces n on n.oid=c.relnamespace
),
triggers as (
  select format('%I.%I',n.nspname,c.relname) as relation,
    case when t.tgisinternal then '<internal>' else t.tgname::text end as name,t.tgisinternal,t.tgenabled,t.tgtype,
    co.conname as constraint_name,t.tgfoid::regprocedure::text as function,
    case when t.tgisinternal then null else md5(pg_get_triggerdef(t.oid)) end as definition_md5
    from pg_trigger t join pg_class c on c.oid=t.tgrelid join namespaces n on n.oid=c.relnamespace
    left join pg_constraint co on co.oid=t.tgconstraint
),
constraints as (
  select format('%I.%I',n.nspname,c.relname) as relation,co.conname,co.contype,co.convalidated,
    co.condeferrable,co.condeferred,md5(pg_get_constraintdef(co.oid)) as definition_md5
    from pg_constraint co join pg_class c on c.oid=co.conrelid join namespaces n on n.oid=c.relnamespace
),
indexes as (
  select format('%I.%I',n.nspname,c.relname) as relation,ix.relname as name,i.indisvalid,i.indisready,i.indisunique,
    md5(pg_get_indexdef(i.indexrelid)) as definition_md5
    from pg_index i join pg_class c on c.oid=i.indrelid join namespaces n on n.oid=c.relnamespace
    join pg_class ix on ix.oid=i.indexrelid
),
functions as (
  select format('%I.%I(%s)',n.nspname,p.proname,pg_get_function_identity_arguments(p.oid)) as name,
    p.prokind,p.prosecdef,p.proleakproof,p.provolatile,p.proparallel,
    coalesce((select jsonb_agg(v order by v) from unnest(p.proconfig) v where v like 'search_path=%'),'[]'::jsonb) as search_path,
    md5(coalesce(array_to_string(array(select v from unnest(p.proconfig) v order by v),E'\n'),'')) as configuration_md5,
    case when p.prokind in ('f','p') then md5(pg_get_functiondef(p.oid)) else null end as definition_md5
    from pg_proc p join namespaces n on n.oid=p.pronamespace
),
defaults as (
  select pg_get_userbyid(d.defaclrole) as creator,coalesce(n.nspname,'*global*') as namespace,d.defaclobjtype,
    case when a.grantee=0 then 'PUBLIC' else pg_get_userbyid(a.grantee)::text end as grantee,
    pg_get_userbyid(a.grantor) as grantor,a.privilege_type,a.is_grantable
    from pg_default_acl d left join pg_namespace n on n.oid=d.defaclnamespace
    cross join lateral aclexplode(d.defaclacl) a
    where d.defaclnamespace=0 or n.nspname in ('public','auth','storage')
),
roles as (
  select rolname,rolsuper,rolinherit,rolcreaterole,rolcreatedb,rolcanlogin,rolreplication,rolbypassrls
    from pg_roles
),
memberships as (
  select pg_get_userbyid(m.roleid) as parent,pg_get_userbyid(m.member) as member,
    pg_get_userbyid(m.grantor) as grantor,m.admin_option,m.inherit_option,m.set_option from pg_auth_members m
),
role_settings as (
  select case when s.setrole=0 then 'ALL' else pg_get_userbyid(s.setrole)::text end as role,
    case when s.setdatabase=0 then '*global*' else '*current_database*' end as scope,
    md5(array_to_string(array(select v from unnest(s.setconfig) v order by v),E'\n')) as settings_md5
    from pg_db_role_setting s where s.setdatabase=0 or s.setdatabase=(select oid from pg_database where datname=current_database())
),
effective as (
  select 'schema'::text as kind,quote_ident(n.nspname) as name,r.rolname,priv,
    has_schema_privilege(r.oid,n.oid,priv) as allowed from namespaces n cross join clients r cross join unnest(array['USAGE','CREATE']) priv
  union all
  select 'function',format('%I.%I(%s)',n.nspname,p.proname,pg_get_function_identity_arguments(p.oid)),r.rolname,'EXECUTE',
    has_function_privilege(r.oid,p.oid,'EXECUTE') from pg_proc p join namespaces n on n.oid=p.pronamespace cross join clients r
  union all
  select 'table',format('%I.%I',n.nspname,c.relname),r.rolname,priv,
    has_table_privilege(r.oid,c.oid,priv) from pg_class c join namespaces n on n.oid=c.relnamespace
    cross join clients r cross join unnest(array['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER']) priv
    where c.relkind in ('r','p','v','m','f')
  union all
  select 'sequence',format('%I.%I',n.nspname,c.relname),r.rolname,priv,
    has_sequence_privilege(r.oid,c.oid,priv) from pg_class c join namespaces n on n.oid=c.relnamespace
    cross join clients r cross join unnest(array['USAGE','SELECT','UPDATE']) priv where c.relkind='S'
)
select jsonb_build_object(
  'format',1,'scope','local-catalog-security-baseline-public-auth-storage',
  'owners',(select coalesce(jsonb_agg(jsonb_build_object('kind',kind,'name',name,'owner',pg_get_userbyid(owner)) order by kind,name),'[]'::jsonb) from objects),
  'acl',(select coalesce(jsonb_agg(to_jsonb(a) order by kind,name,grantee,grantor,privilege_type,is_grantable),'[]'::jsonb) from acl_rows a),
  'column_acl',(select coalesce(jsonb_agg(to_jsonb(a) order by name,grantee,grantor,privilege_type,is_grantable),'[]'::jsonb) from column_acl_rows a),
  'relations',(select coalesce(jsonb_agg(to_jsonb(r) order by name),'[]'::jsonb) from relations r),
  'policies',(select coalesce(jsonb_agg(to_jsonb(p) order by relation,polname),'[]'::jsonb) from policies p),
  'triggers',(select coalesce(jsonb_agg(to_jsonb(t) order by relation,name,constraint_name,tgtype,function,tgenabled),'[]'::jsonb) from triggers t),
  'constraints',(select coalesce(jsonb_agg(to_jsonb(c) order by relation,conname),'[]'::jsonb) from constraints c),
  'indexes',(select coalesce(jsonb_agg(to_jsonb(i) order by relation,name),'[]'::jsonb) from indexes i),
  'functions',(select coalesce(jsonb_agg(to_jsonb(f) order by name),'[]'::jsonb) from functions f),
  'default_entries',(select coalesce(jsonb_agg(jsonb_build_object('creator',pg_get_userbyid(d.defaclrole),'namespace',coalesce(n.nspname,'*global*'),'type',d.defaclobjtype) order by pg_get_userbyid(d.defaclrole),coalesce(n.nspname,'*global*'),d.defaclobjtype),'[]'::jsonb) from pg_default_acl d left join pg_namespace n on n.oid=d.defaclnamespace where d.defaclnamespace=0 or n.nspname in ('public','auth','storage')),
  'defaults',(select coalesce(jsonb_agg(to_jsonb(d) order by creator,namespace,defaclobjtype,grantee,grantor,privilege_type,is_grantable),'[]'::jsonb) from defaults d),
  'roles',(select coalesce(jsonb_agg(to_jsonb(r) order by rolname),'[]'::jsonb) from roles r),
  'memberships',(select coalesce(jsonb_agg(to_jsonb(m) order by parent,member,grantor),'[]'::jsonb) from memberships m),
  'role_settings',(select coalesce(jsonb_agg(to_jsonb(s) order by role,scope),'[]'::jsonb) from role_settings s),
  'effective',(select coalesce(jsonb_agg(to_jsonb(e) order by kind,name,rolname,priv),'[]'::jsonb) from effective e)
);
commit;
