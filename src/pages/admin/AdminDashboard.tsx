import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Activity, ArrowLeft, BadgePercent, Boxes, CircleUserRound, LayoutDashboard, LogOut, Package, Pencil, Plus, Search, Settings2, ShieldCheck, Ticket, Trash2, X } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { ImageWithSkeleton } from '../../components/ui/ImageWithSkeleton'
import type { AccountProfile, Category, Promotion, StoreSettings } from '../../types/product'

type Section = 'overview' | 'products' | 'categories' | 'promotions' | 'coupons' | 'contact' | 'accounts'
type Row = Record<string, any>
type AdminUser = { id: string; username: string; role: string; is_active: boolean; email: string; display_name: string; created_at: string }
const menu: { id: Section; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'categories', label: 'Categories', icon: Boxes },
  { id: 'promotions', label: 'Promotions', icon: BadgePercent },
  { id: 'coupons', label: 'Discount coupons', icon: Ticket },
  { id: 'contact', label: 'Contact settings', icon: Settings2 },
  { id: 'accounts', label: 'Accounts', icon: CircleUserRound },
]
const slugify = (value: string) => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const displayPrice = (value: number | string | null) => value == null ? '-' : new Intl.NumberFormat('es-CU', { style: 'currency', currency: 'CUP', maximumFractionDigits: 0 }).format(Number(value))
const field = (form: FormData, key: string) => String(form.get(key) ?? '').trim()
const optionalNumber = (form: FormData, key: string) => field(form, key) ? Number(field(form, key)) : null
const switchValue = (form: FormData, key: string) => form.get(key) === 'on'

export function AdminDashboard() {
  const [sessionReady, setSessionReady] = useState(false)
  const [admin, setAdmin] = useState<AccountProfile | null>(null)
  const [loginName, setLoginName] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [section, setSection] = useState<Section>('overview')
  const [products, setProducts] = useState<Row[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [promotions, setPromotions] = useState<Promotion[]>([])
  const [coupons, setCoupons] = useState<Row[]>([])
  const [settings, setSettings] = useState<StoreSettings | null>(null)
  const [accounts, setAccounts] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [editorOpen, setEditorOpen] = useState(false)
  const [editing, setEditing] = useState<Row | null>(null)
  const [query, setQuery] = useState('')
  const [uploadingImages, setUploadingImages] = useState(false)
  const editorFormRef = useRef<HTMLFormElement>(null)

  const loadAccounts = useCallback(async () => {
    const { data, error: requestError } = await supabase.functions.invoke('account-manager', { body: { action: 'list' } })
    if (requestError) throw requestError
    setAccounts(data.accounts ?? [])
  }, [])
  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    const [productResult, categoryResult, promotionResult, couponResult, settingsResult] = await Promise.all([
      supabase.from('products').select('*,categories(name,slug)').order('created_at', { ascending: false }),
      supabase.from('categories').select('*').order('sort_order'),
      supabase.from('promotions').select('*').order('sort_order'),
      supabase.from('discount_coupons').select('*').order('created_at', { ascending: false }),
      supabase.from('store_settings').select('*').eq('id', 1).single(),
    ])
    if (productResult.error) setError(productResult.error.message); else setProducts(productResult.data ?? [])
    if (categoryResult.error) setError(categoryResult.error.message); else setCategories(categoryResult.data ?? [])
    if (promotionResult.error) setError(promotionResult.error.message); else setPromotions(promotionResult.data ?? [])
    if (couponResult.error) setError(couponResult.error.message); else setCoupons(couponResult.data ?? [])
    if (!settingsResult.error) setSettings(settingsResult.data)
    try { await loadAccounts() } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not load accounts') }
    setLoading(false)
  }, [loadAccounts])
  const verifySession = useCallback(async () => {
    const { data } = await supabase.auth.getSession()
    if (!data.session) { setSessionReady(true); return }
    const { data: profile, error: profileError } = await supabase.from('profiles').select('*').eq('id', data.session.user.id).single()
    if (profileError || profile?.role !== 'admin' || !profile.is_active) {
      await supabase.auth.signOut()
      setError('This account does not have administrator access.')
    } else {
      setAdmin({ ...profile, email: data.session.user.email ?? '' })
    }
    setSessionReady(true)
  }, [])

  useEffect(() => { document.title = 'TiendaOnlineHLG · Admin'; void verifySession() }, [verifySession])
  useEffect(() => { if (admin) void loadData() }, [admin, loadData])

  const filteredProducts = useMemo(() => products.filter((row) => `${row.name} ${row.sku} ${row.slug}`.toLowerCase().includes(query.toLowerCase())), [products, query])
  const filteredCoupons = useMemo(() => coupons.filter((row) => row.code.toLowerCase().includes(query.toLowerCase())), [coupons, query])
  const sectionTitle = menu.find((item) => item.id === section)?.label ?? 'Overview'

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setLoading(true); setError('')
    const identity = loginName.trim().toLowerCase()
    const email = identity.includes('@') ? identity : `${identity}@yulishop.cu`
    const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password: loginPassword })
    if (authError || !data.user) { setError(authError?.message ?? 'Sign in failed'); setLoading(false); return }
    const { data: profile, error: profileError } = await supabase.from('profiles').select('*').eq('id', data.user.id).single()
    if (profileError || profile?.role !== 'admin' || !profile.is_active) {
      await supabase.auth.signOut(); setError('Administrator access required.'); setLoading(false); return
    }
    setAdmin({ ...profile, email: data.user.email ?? '' }); setLoading(false)
  }

  function openEditor(row: Row | null = null) { setEditing(row); setError(''); setEditorOpen(true) }
  async function uploadImages(files: FileList | null, folder: string, fieldName: string, append: boolean) {
    if (!files?.length) return
    const selectedFiles = Array.from(files)
    const invalidFile = selectedFiles.find((file) => !['image/jpeg','image/png','image/webp','image/avif'].includes(file.type) || file.size > 5 * 1024 * 1024)
    if (invalidFile) { setError(`${invalidFile.name}: use JPG, PNG, WebP or AVIF under 5 MB.`); return }
    setUploadingImages(true); setError('')
    try {
      const urls: string[] = []
      for (const file of selectedFiles) {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-')
        const path = `${folder}/${crypto.randomUUID()}-${safeName}`
        const { error: uploadError } = await supabase.storage.from('catalog-images').upload(path, file, { cacheControl: '31536000', contentType: file.type, upsert: false })
        if (uploadError) throw uploadError
        urls.push(supabase.storage.from('catalog-images').getPublicUrl(path).data.publicUrl)
      }
      const field = editorFormRef.current?.elements.namedItem(fieldName)
      if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
        field.value = append ? [field.value.trim(), ...urls].filter(Boolean).join('\n') : urls[0]
      }
      setNotice(urls.length === 1 ? 'Image uploaded to Supabase' : `${urls.length} images uploaded to Supabase`)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Image upload failed')
    } finally {
      setUploadingImages(false)
    }
  }
  async function removeRow(row: Row) {
    const label = row.code ?? row.name ?? row.headline ?? row.username ?? 'this record'
    if (!window.confirm(`Delete ${label}? This action cannot be undone.`)) return
    setError('')
    if (section === 'accounts') {
      const { error: invokeError } = await supabase.functions.invoke('account-manager', { body: { action: 'delete', id: row.id } })
      if (invokeError) { setError(invokeError.message); return }
    } else {
      const table = section === 'products' ? 'products' : section === 'categories' ? 'categories' : section === 'coupons' ? 'discount_coupons' : 'promotions'
      const { error: deleteError } = await supabase.from(table).delete().eq('id', row.id)
      if (deleteError) { setError(deleteError.message); return }
    }
    setNotice('Record deleted'); await loadData()
  }

  async function saveEditor(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError('')
    const form = new FormData(event.currentTarget)
    const name = field(form, 'name')
    let table = ''
    let payload: Row = {}
    if (section === 'products') {
      table = 'products'
      payload = { name, slug: field(form, 'slug') || slugify(name), sku: field(form, 'sku'), category_id: field(form, 'category_id') || null, description: field(form, 'description'), unit_price: Number(field(form, 'unit_price')), compare_at_price: optionalNumber(form, 'compare_at_price'), currency: field(form, 'currency') || 'CUP', inventory_quantity: Number(field(form, 'inventory_quantity') || 0), status: field(form, 'status'), image_url: field(form, 'image_url'), image_gallery: field(form, 'image_gallery').split('\n').map((value) => value.trim()).filter(Boolean), is_featured: switchValue(form, 'is_featured'), weight_grams: optionalNumber(form, 'weight_grams'), seo_title: field(form, 'seo_title') || null, seo_description: field(form, 'seo_description') || null, updated_at: new Date().toISOString() }
    } else if (section === 'categories') {
      table = 'categories'
      payload = { name, slug: field(form, 'slug') || slugify(name), description: field(form, 'description'), icon_name: field(form, 'icon_name'), image_url: field(form, 'image_url') || null, sort_order: Number(field(form, 'sort_order') || 0), is_active: switchValue(form, 'is_active'), seo_title: field(form, 'seo_title') || null, seo_description: field(form, 'seo_description') || null, updated_at: new Date().toISOString() }
    } else if (section === 'promotions') {
      table = 'promotions'
      payload = { name, slug: field(form, 'slug') || slugify(name), headline: field(form, 'headline'), description: field(form, 'description'), placement: field(form, 'placement'), discount_percent: optionalNumber(form, 'discount_percent'), image_url: field(form, 'image_url') || null, destination_url: field(form, 'destination_url') || '#catalog', starts_at: field(form, 'starts_at') || null, ends_at: field(form, 'ends_at') || null, sort_order: Number(field(form, 'sort_order') || 0), is_active: switchValue(form, 'is_active'), updated_at: new Date().toISOString() }
    } else if (section === 'coupons') {
      table = 'discount_coupons'
      payload = { code: field(form, 'code').toUpperCase(), discount_type: field(form, 'discount_type'), discount_value: Number(field(form, 'discount_value')), expires_at: field(form, 'expires_at') ? new Date(field(form, 'expires_at')).toISOString() : null, remaining_uses: optionalNumber(form, 'remaining_uses'), is_active: switchValue(form, 'is_active'), updated_at: new Date().toISOString() }
    } else if (section === 'contact') {
      const next = { id: 1, store_name: field(form, 'store_name'), contact_phone: field(form, 'contact_phone'), purchase_message_template: field(form, 'purchase_message_template'), help_message_template: field(form, 'help_message_template'), delivery_area: field(form, 'delivery_area'), currency: field(form, 'currency') || 'CUP', updated_at: new Date().toISOString() }
      const { error: saveError } = await supabase.from('store_settings').upsert(next)
      if (saveError) setError(saveError.message); else { setSettings(next); setNotice('Contact settings saved') }
      setSaving(false); return
    } else if (section === 'accounts') {
      const action = editing ? 'update' : 'create'
      const accountPayload = { action, id: editing?.id, username: field(form, 'username'), display_name: field(form, 'display_name'), email: field(form, 'email'), password: field(form, 'password'), role: field(form, 'role'), is_active: switchValue(form, 'is_active') }
      const { error: saveError } = await supabase.functions.invoke('account-manager', { body: accountPayload })
      if (saveError) setError(saveError.message); else { setNotice(editing ? 'Account updated' : 'Account created'); setEditorOpen(false); await loadData() }
      setSaving(false); return
    }
    const result = editing ? await supabase.from(table).update(payload).eq('id', editing.id) : await supabase.from(table).insert(payload)
    if (result.error) setError(result.error.message); else { setNotice(editing ? 'Changes saved' : 'Record created'); setEditorOpen(false); await loadData() }
    setSaving(false)
  }

  async function signOut() { await supabase.auth.signOut(); setAdmin(null); setSection('overview') }
  if (!sessionReady) return <div className="admin-loading-screen"><div className="admin-loader"/></div>
  if (!admin) return <main className="admin-login-page"><a className="admin-back" href="/"><ArrowLeft/> Back to TiendaOnlineHLG</a><section className="admin-login-card"><div className="admin-login-mark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M5 8.5h14l-1.25 11h-11.5L5 8.5Z" /><path d="M8.5 8.5V6.75a3.5 3.5 0 0 1 7 0V8.5" /><path d="M9.5 12.5h5M12 12.5v3.25" /><path d="M18 3.5v3M16.5 5h3" /></svg></div><span className="admin-kicker">PRIVATE STORE ACCESS</span><h1>Welcome back.</h1><p>Sign in to manage your TiendaOnlineHLG storefront.</p><form onSubmit={signIn}><label>Username or email<input autoComplete="username" value={loginName} onChange={(event)=>setLoginName(event.target.value)} required placeholder="mrdevil"/></label><label>Password<input type="password" autoComplete="current-password" value={loginPassword} onChange={(event)=>setLoginPassword(event.target.value)} required placeholder="Your password"/></label>{error&&<p className="admin-error">{error}</p>}<button className="admin-primary" disabled={loading}>{loading?'Signing in...':'Sign in'} <ShieldCheck/></button></form></section></main>

  const rows = section === 'products' ? filteredProducts : section === 'categories' ? categories as unknown as Row[] : section === 'promotions' ? promotions as unknown as Row[] : section === 'coupons' ? filteredCoupons : accounts as unknown as Row[]
  return <div className="admin-shell"><aside className="admin-sidebar"><a href="/" className="admin-brand"><span className="admin-brand__mark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M5 8.5h14l-1.25 11h-11.5L5 8.5Z" /><path d="M8.5 8.5V6.75a3.5 3.5 0 0 1 7 0V8.5" /><path d="M9.5 12.5h5M12 12.5v3.25" /><path d="M18 3.5v3M16.5 5h3" /></svg></span><span>TiendaOnlineHLG<small>STORE ADMIN</small></span></a><nav>{menu.map(({id,label,icon:Icon})=><button key={id} className={section===id?'active':''} onClick={()=>{setSection(id);setError('')}}><Icon/><span>{label}</span>{id==='accounts'&&<b>{accounts.length}</b>}</button>)}</nav><div className="admin-sidebar__bottom"><span className="admin-user-avatar">{(admin.display_name||admin.username).slice(0,1).toUpperCase()}</span><span className="admin-user-label"><strong>{admin.display_name||admin.username}</strong><small>Administrator</small></span><button className="admin-icon-button" onClick={signOut} aria-label="Sign out"><LogOut/></button></div></aside>
    <main className="admin-main"><header className="admin-topbar"><div><span className="admin-kicker">TiendaOnlineHLG / ADMIN</span><h1>{sectionTitle}</h1></div><div className="admin-topbar__actions"><a className="admin-view-store" href="/" target="_blank" rel="noreferrer">View storefront <ArrowLeft/></a><button className="admin-icon-button" onClick={()=>void loadData()} aria-label="Refresh data"><Activity/></button></div></header>
      {error&&<div className="admin-alert">{error}<button onClick={()=>setError('')} aria-label="Dismiss"><X/></button></div>}{notice&&<div className="admin-notice">{notice}<button onClick={()=>setNotice('')} aria-label="Dismiss"><X/></button></div>}
      {section==='overview'?<section className="admin-overview"><div className="admin-welcome-card"><div><span className="admin-kicker">STORE OVERVIEW</span><h2>Your store, at a glance.</h2><p>Manage your catalog, storefront content, and accounts from one place.</p></div><div className="admin-welcome-art"><span>Y</span><i/><b/></div></div><div className="admin-stat-grid">{[[Package,'Products',products.length],[Boxes,'Categories',categories.length],[BadgePercent,'Promotions',promotions.length],[CircleUserRound,'Accounts',accounts.length]].map(([Icon,label,value]:any)=><article className="admin-stat" key={label}><span><Icon/></span><small>{label}</small><strong>{value}</strong></article>)}</div><div className="admin-panel admin-quick-panel"><div className="admin-panel-heading"><div><h2>Quick access</h2><p>Continue managing your storefront.</p></div></div><div className="admin-quick-links">{menu.slice(1).map(({id,label,icon:Icon})=><button key={id} onClick={()=>setSection(id)}><span><Icon/></span><strong>{label}</strong><ArrowLeft/></button>)}</div></div></section>
      :section==='coupons'?<CouponManagementPanel coupons={coupons} loading={loading} query={query} onQueryChange={setQuery} onCreate={()=>openEditor(null)} onEdit={openEditor} onDelete={(row)=>void removeRow(row)}/>
      :section==='contact'?<section className="admin-panel admin-contact-panel"><div className="admin-panel-heading"><div><h2>Store contact</h2><p>These details appear across the storefront.</p></div><button className="admin-primary admin-small" onClick={()=>openEditor(settings as unknown as Row)}>Edit settings <Pencil/></button></div><div className="admin-contact-grid"><article><small>Store name</small><strong>{settings?.store_name}</strong></article><article><small>Contact phone / WhatsApp</small><strong>{settings?.contact_phone}</strong></article><article><small>Delivery area</small><strong>{settings?.delivery_area}</strong></article><article><small>Currency</small><strong>{settings?.currency}</strong></article><article className="wide"><small>Purchase message</small><p>{settings?.purchase_message_template}</p></article><article className="wide"><small>Help message</small><p>{settings?.help_message_template}</p></article></div></section>
      :<section className="admin-panel"><div className="admin-panel-heading"><div><h2>{sectionTitle}</h2><p>{section==='products'?'Manage pricing, inventory, product media, and SEO.':section==='categories'?'Organize collections and their storefront presentation.':section==='promotions'?'Schedule offers for the home page and top banner.':'Manage sign-in accounts and access roles.'}</p></div><button className="admin-primary admin-small" onClick={()=>openEditor(null)}><Plus/> Add {section==='products'?'product':section==='categories'?'category':section==='promotions'?'promotion':'account'}</button></div>
        <div className="admin-table-tools"><label><Search/><input placeholder={`Search ${section}...`} value={query} onChange={event=>setQuery(event.target.value)}/></label><span>{rows.length} records</span></div>
        <div className="admin-table-wrap"><table className="admin-table"><thead><tr>{section==='products'?<><th>Product</th><th>SKU</th><th>Category</th><th>Price</th><th>Inventory</th><th>Status</th><th/></>:section==='categories'?<><th>Category</th><th>Slug</th><th>Icon / image</th><th>Products</th><th>Status</th><th/></>:section==='promotions'?<><th>Promotion</th><th>Placement</th><th>Discount</th><th>Schedule</th><th>Status</th><th/></>:<><th>Account</th><th>Email</th><th>Role</th><th>Status</th><th>Created</th><th/></>}</tr></thead><tbody>{loading?Array.from({length:5},(_,i)=><tr key={i} className="admin-skeleton-row"><td colSpan={7}><i/></td></tr>):rows.map(row=><tr key={row.id}>{section==='products'?<><td><div className="admin-product-cell"><ImageWithSkeleton className="admin-product-image" src={row.image_url??''} alt=""/><span><strong>{row.name}</strong><small>{row.slug}</small></span></div></td><td>{row.sku}</td><td>{row.categories?.name??'Unassigned'}</td><td>{displayPrice(row.unit_price)}{row.compare_at_price&&<small className="admin-muted-block">Was {displayPrice(row.compare_at_price)}</small>}</td><td>{row.inventory_quantity}</td><td><span className={`admin-status ${row.status}`}>{row.status}</span></td></>:section==='categories'?<><td><strong>{row.name}</strong><small className="admin-muted-block">{row.description}</small></td><td>{row.slug}</td><td>{row.image_url?<ImageWithSkeleton className="admin-mini-image" src={row.image_url} alt=""/>:<span className="admin-icon-name">{row.icon_name}</span>}</td><td>{products.filter(product=>product.category_id===row.id).length}</td><td><span className={`admin-status ${row.is_active?'active':'draft'}`}>{row.is_active?'Active':'Hidden'}</span></td></>:section==='promotions'?<><td><strong>{row.headline}</strong><small className="admin-muted-block">{row.name}</small></td><td>{row.placement.replace('_',' ')}</td><td>{row.discount_percent?`${row.discount_percent}%`:'-'}</td><td>{row.starts_at?new Date(row.starts_at).toLocaleDateString():'Always on'}</td><td><span className={`admin-status ${row.is_active?'active':'draft'}`}>{row.is_active?'Active':'Paused'}</span></td></>:<><td><strong>{row.display_name||row.username}</strong><small className="admin-muted-block">@{row.username}{row.username==='mrdevil'&&<span className="protected-tag"> Protected</span>}</small></td><td>{row.email}</td><td><span className={`admin-role ${row.role}`}>{row.role}</span></td><td><span className={`admin-status ${row.is_active?'active':'draft'}`}>{row.is_active?'Active':'Disabled'}</span></td><td>{new Date(row.created_at).toLocaleDateString()}</td></>}<td className="admin-row-actions"><button className="admin-icon-button" disabled={section==='accounts'&&row.username==='mrdevil'} onClick={()=>openEditor(row)} aria-label="Edit"><Pencil/></button><button className="admin-icon-button danger" disabled={section==='accounts'&&row.username==='mrdevil'} onClick={()=>void removeRow(row)} aria-label="Delete"><Trash2/></button></td></tr>)}</tbody></table></div>
      </section>}
    </main>
    {editorOpen&&<div className="admin-modal" role="presentation"><button className="admin-modal__backdrop" onClick={()=>setEditorOpen(false)} aria-label="Close editor"/><form ref={editorFormRef} className="admin-editor" onSubmit={saveEditor}><header><div><span className="admin-kicker">{editing?'EDIT':'CREATE'} {section.toUpperCase()}</span><h2>{editorTitle(section,editing)}</h2></div><button type="button" className="admin-icon-button" onClick={()=>setEditorOpen(false)} aria-label="Close"><X/></button></header><div className="admin-editor__body">{renderFields(section,editing,categories,settings,uploadImages,uploadingImages)}{error&&<div className="admin-error">{error}</div>}</div><footer><button type="button" className="admin-secondary" onClick={()=>setEditorOpen(false)}>Cancel</button><button className="admin-primary" disabled={saving||uploadingImages}>{uploadingImages?'Uploading image...':saving?'Saving...':editing?'Save changes':'Create record'}</button></footer></form></div>}
  </div>
}

function CouponManagementPanel({coupons,loading,query,onQueryChange,onCreate,onEdit,onDelete}:{coupons:Row[];loading:boolean;query:string;onQueryChange:(value:string)=>void;onCreate:()=>void;onEdit:(row:Row)=>void;onDelete:(row:Row)=>void}) {
  const now = Date.now()
  const visible = coupons.filter((coupon)=>coupon.code.toLowerCase().includes(query.toLowerCase()))
  const state = (coupon:Row) => !coupon.is_active ? 'Paused' : coupon.expires_at && new Date(coupon.expires_at).getTime() <= now ? 'Expired' : coupon.remaining_uses === 0 ? 'Used up' : 'Active'
  return <section className="admin-panel"><div className="admin-panel-heading"><div><h2>Discount coupons</h2><p>Manage percentage or fixed discounts, expiration dates, and remaining redemptions.</p></div><button className="admin-primary admin-small" onClick={onCreate}><Plus/> Add coupon</button></div>
    <div className="admin-table-tools"><label><Search/><input placeholder="Search coupon codes..." value={query} onChange={(event)=>onQueryChange(event.target.value)}/></label><span>{visible.length} coupons</span></div>
    <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Code</th><th>Discount</th><th>Expires</th><th>Uses remaining</th><th>Status</th><th/></tr></thead><tbody>{loading?Array.from({length:4},(_,index)=><tr key={index} className="admin-skeleton-row"><td colSpan={6}><i/></td></tr>):visible.length?visible.map((coupon)=><tr key={coupon.id}><td><strong className="coupon-admin-code">{coupon.code}</strong><small className="admin-muted-block">Used {coupon.times_used} {coupon.times_used===1?'time':'times'}</small></td><td>{coupon.discount_type==='percentage'?`${coupon.discount_value}%`:`${displayPrice(coupon.discount_value)}`}</td><td>{coupon.expires_at?new Date(coupon.expires_at).toLocaleString('es-CU',{dateStyle:'medium',timeStyle:'short'}):'No expiration'}</td><td>{coupon.remaining_uses===null?'Unlimited':coupon.remaining_uses}</td><td><span className={`admin-status ${state(coupon)==='Active'?'active':'draft'}`}>{state(coupon)}</span></td><td className="admin-row-actions"><button className="admin-icon-button" onClick={()=>onEdit(coupon)} aria-label={`Edit ${coupon.code}`}><Pencil/></button><button className="admin-icon-button danger" onClick={()=>onDelete(coupon)} aria-label={`Delete ${coupon.code}`}><Trash2/></button></td></tr>):<tr><td colSpan={6} className="admin-empty-cell">{query?'No coupons match this code.':'No discount coupons yet. Create one to offer a discount at checkout.'}</td></tr>}</tbody></table></div>
  </section>
}

function editorTitle(section: Section, editing: Row | null) { if(section==='contact')return 'Store contact details';const name=section==='products'?'product':section==='categories'?'category':section==='promotions'?'promotion':section==='coupons'?'discount coupon':'account';return `${editing?'Edit':'New'} ${name}` }
function renderFields(section: Section, row: Row | null, categories: Category[], settings: StoreSettings | null, onUpload: (files: FileList | null, folder: string, fieldName: string, append: boolean) => Promise<void>, uploading: boolean) {
  if(section==='products')return <>
    <Field label="Product name" name="name" required defaultValue={row?.name}/><Field label="Slug" name="slug" defaultValue={row?.slug} hint="Leave blank to generate from the name."/><Field label="SKU" name="sku" required defaultValue={row?.sku}/><label className="admin-field"><span>Category</span><select name="category_id" defaultValue={row?.category_id??''}><option value="">Unassigned</option>{categories.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label><Field label="Description" name="description" multiline defaultValue={row?.description}/><div className="admin-fields-two"><Field label="Price" name="unit_price" type="number" min="0" step="1" required defaultValue={row?.unit_price}/><Field label="Compare-at price" name="compare_at_price" type="number" min="0" step="1" defaultValue={row?.compare_at_price}/><Field label="Currency" name="currency" defaultValue={row?.currency??'CUP'}/><Field label="Inventory quantity" name="inventory_quantity" type="number" min="0" defaultValue={row?.inventory_quantity??0}/><label className="admin-field"><span>Status</span><select name="status" defaultValue={row?.status??'active'}><option value="active">Active</option><option value="draft">Draft</option><option value="archived">Archived</option></select></label><Field label="Weight (grams)" name="weight_grams" type="number" min="0" defaultValue={row?.weight_grams}/></div><ImageField label="Main image" name="image_url" folder="products" defaultValue={row?.image_url} onUpload={onUpload} uploading={uploading} hint="Paste a direct image URL or upload one. Google redirect links and blocked hotlinks may not display."/><ImageField label="Image gallery URLs" name="image_gallery" folder="products" defaultValue={Array.isArray(row?.image_gallery)?row.image_gallery.join('\n'):''} multiple onUpload={onUpload} uploading={uploading} hint="One direct URL per line, or upload several images."/><Field label="SEO title" name="seo_title" defaultValue={row?.seo_title}/><Field label="SEO description" name="seo_description" multiline defaultValue={row?.seo_description}/><CheckField label="Feature this product" name="is_featured" defaultChecked={row?.is_featured}/>
  </>
  if(section==='categories')return <><Field label="Category name" name="name" required defaultValue={row?.name}/><Field label="Slug" name="slug" defaultValue={row?.slug}/><Field label="Description" name="description" multiline defaultValue={row?.description}/><label className="admin-field"><span>Representative icon</span><select name="icon_name" defaultValue={row?.icon_name??'Shapes'}>{['Shapes','Shirt','House','CookingPot','Sparkles','Headphones','Armchair','BookOpen','Baby','Watch'].map(icon=><option key={icon}>{icon}</option>)}</select></label><ImageField label="Category image" name="image_url" folder="categories" defaultValue={row?.image_url} onUpload={onUpload} uploading={uploading} hint="Upload a square image or paste a direct image URL."/><Field label="Sort order" name="sort_order" type="number" defaultValue={row?.sort_order??0}/><Field label="SEO title" name="seo_title" defaultValue={row?.seo_title}/><Field label="SEO description" name="seo_description" multiline defaultValue={row?.seo_description}/><CheckField label="Visible on storefront" name="is_active" defaultChecked={row?.is_active??true}/></>
  if(section==='promotions')return <><Field label="Internal name" name="name" required defaultValue={row?.name}/><Field label="Slug" name="slug" defaultValue={row?.slug}/><Field label="Headline" name="headline" required defaultValue={row?.headline}/><Field label="Description" name="description" multiline defaultValue={row?.description}/><label className="admin-field"><span>Placement</span><select name="placement" defaultValue={row?.placement??'top_banner'}><option value="top_banner">Top announcement banner</option><option value="home_feature">Home feature card</option></select></label><div className="admin-fields-two"><Field label="Discount percent" name="discount_percent" type="number" min="0" max="100" step=".1" defaultValue={row?.discount_percent}/><Field label="Sort order" name="sort_order" type="number" defaultValue={row?.sort_order??0}/></div><ImageField label="Promotion image" name="image_url" folder="promotions" defaultValue={row?.image_url} onUpload={onUpload} uploading={uploading} hint="Paste a direct URL or upload a public campaign image."/><Field label="Destination URL" name="destination_url" defaultValue={row?.destination_url??'#catalog'}/><div className="admin-fields-two"><Field label="Starts at" name="starts_at" type="datetime-local" defaultValue={row?.starts_at?.slice(0,16)}/><Field label="Ends at" name="ends_at" type="datetime-local" defaultValue={row?.ends_at?.slice(0,16)}/></div><CheckField label="Publish promotion" name="is_active" defaultChecked={row?.is_active??true}/></>
  if(section==='coupons')return <><Field label="Coupon code" name="code" required defaultValue={row?.code} hint="4–16 letters or numbers. The code is saved in uppercase."/><label className="admin-field"><span>Discount type</span><select name="discount_type" defaultValue={row?.discount_type??'percentage'}><option value="percentage">Percentage</option><option value="fixed_amount">Fixed amount ({settings?.currency??'CUP'})</option></select></label><Field label="Discount value" name="discount_value" type="number" min="0.01" step="0.01" required defaultValue={row?.discount_value}/><Field label="Expiration date" name="expires_at" type="datetime-local" defaultValue={row?.expires_at?new Date(new Date(row.expires_at).getTime()-new Date(row.expires_at).getTimezoneOffset()*60000).toISOString().slice(0,16):''} hint="Leave empty for no expiration."/><Field label="Remaining uses" name="remaining_uses" type="number" min="0" step="1" defaultValue={row?.remaining_uses} hint="Leave empty for unlimited uses."/><CheckField label="Coupon enabled" name="is_active" defaultChecked={row?.is_active??true}/></>
  if(section==='accounts')return <><Field label="Username" name="username" required defaultValue={row?.username}/><Field label="Display name" name="display_name" defaultValue={row?.display_name}/><Field label="Email" name="email" type="email" required defaultValue={row?.email}/><Field label={row?'New password (optional)':'Temporary password'} name="password" type="password" required={!row} autoComplete="new-password" hint={row?'Leave blank to keep current password.':'Use at least 8 characters.'}/><label className="admin-field"><span>Role</span><select name="role" defaultValue={row?.role??'customer'}><option value="customer">Customer</option><option value="admin">Administrator</option></select></label><CheckField label="Account enabled" name="is_active" defaultChecked={row?.is_active??true}/></>
  return <><Field label="Store name" name="store_name" required defaultValue={settings?.store_name}/><Field label="Phone / WhatsApp" name="contact_phone" required defaultValue={settings?.contact_phone}/><Field label="Delivery area" name="delivery_area" defaultValue={settings?.delivery_area}/><Field label="Currency" name="currency" defaultValue={settings?.currency}/><Field label="Purchase message template" name="purchase_message_template" multiline defaultValue={settings?.purchase_message_template}/><Field label="Help message template" name="help_message_template" multiline defaultValue={settings?.help_message_template}/></>
}
function Field({label,name,defaultValue,type='text',required=false,multiline=false,hint,min,max,step,autoComplete}:{label:string;name:string;defaultValue?:string|number|null;type?:string;required?:boolean;multiline?:boolean;hint?:string;min?:string;max?:string;step?:string;autoComplete?:string}){return <label className="admin-field"><span>{label}</span>{multiline?<textarea name={name} rows={3} defaultValue={defaultValue??''} required={required}/>:<input name={name} type={type} defaultValue={defaultValue??''} required={required} min={min} max={max} step={step} autoComplete={autoComplete}/>}{hint&&<small>{hint}</small>}</label>}
function ImageField({label,name,folder,defaultValue,multiple=false,onUpload,uploading,hint}:{label:string;name:string;folder:string;defaultValue?:string;multiple?:boolean;onUpload:(files:FileList|null,folder:string,fieldName:string,append:boolean)=>Promise<void>;uploading:boolean;hint:string}){return <div className="admin-image-field"><label className="admin-field"><span>{label}</span>{multiple?<textarea name={name} rows={3} defaultValue={defaultValue??''}/>:<input name={name} type="url" defaultValue={defaultValue??''} placeholder="https://example.com/image.webp"/>}</label><label className="admin-upload-control"><span>{uploading?'Uploading...':'Upload image'+(multiple?'s':'')}</span><input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple={multiple} disabled={uploading} onChange={(event)=>{const input=event.currentTarget;void onUpload(input.files,folder,name,multiple).finally(()=>{input.value=''})}}/></label><small>{hint} Files are stored in the Supabase catalog-images bucket (max. 5 MB each).</small></div>}
function CheckField({label,name,defaultChecked}:{label:string;name:string;defaultChecked:boolean}){return <label className="admin-check"><input type="checkbox" name={name} defaultChecked={defaultChecked}/><span>{label}</span></label>}
