import React, { useState, useEffect } from 'react'
import {
  View,
  ScrollView,
  StatusBar,
  AppState,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Modal,
  Switch,
  BackHandler,
  Image,
  Share,
} from 'react-native'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import { useFonts } from 'expo-font'
import { Feather } from '@expo/vector-icons'
import * as Picker from 'expo-image-picker'
import {
  Scale,
  T,
  I,
  Tap,
  Button,
  Circle,
  Field,
  Mark,
  Brand,
  Thumb,

  s,
  purple,
  ink,
  gray,
  green,
  red,
  line,
} from './ui'
import { firstScreens } from './screens'
const tabs = [
  [18, 'Início', 'home'],
  [20, 'Produtos', 'package'],
  [41, 'Vendas', 'shopping-bag'],
  [67, 'Relatórios', 'bar-chart-2'],
  [75, 'Mais', 'menu'],
]
import * as store from './offline'
import * as Network from 'expo-network'
import { request } from './api'
import { inPeriod, parseDate } from './dates'

const emptyCompany = {
  items: [], people: [], sales: [], history: [], production: [], entries: [], settings: {},
}
const preferenceKeys = ['94', '95', '96', '97', 'size', 'Mais contraste', 'avatar', 'logo', 'address']
const profileOf = user => ({
  name: user.name, email: user.email || '', phone: user.phone || '',
  business: user.business_name || user.name, city: user.city || '', state: user.state || '',
})
const money = (n) =>
  'R$ ' +
  Number(n).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
const num = (v) => Number(String(v ?? '').replace(',', '.')) || 0
const total = (list) => list.reduce((a, x) => a + x.price * x.count, 0)
const flex = { flex: 1 },
  center = { textAlign: 'center' },
  gap = { gap: 14 }
const normalize = (t) =>
  t
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
export default function App() {
  const [ready, error] = useFonts({
    ...Feather.font,
    regular: require('@expo-google-fonts/dm-sans/400Regular/DMSans_400Regular.ttf'),
    bold: require('@expo-google-fonts/dm-sans/700Bold/DMSans_700Bold.ttf'),
    script: require('@expo-google-fonts/courgette/400Regular/Courgette_400Regular.ttf'),
  })
  if (error) throw error
  return <SafeAreaProvider>{ready && <Mobile />}</SafeAreaProvider>
}
function Mobile() {
  const [stack, nav] = useState([1]),
    p = stack.at(-1)
  const [sheet, open] = useState(null),
    [q, search] = useState(''),
    [v, set] = useState({})
  const patch = (data) => set((old) => ({ ...old, ...data }))
  const categories = v[94] || [
      'Artesanato',
      'Roça e horta',
      'Criação',
      'Pesca',
      'Extrativismo',
      'Alimentos',
      'Outro',
    ],
    payments = v[95] || ['Dinheiro', 'Pix', 'Cartão', 'Fiado']
  const now = new Date()
  const date = [now.getDate(), now.getMonth() + 1, now.getFullYear()]
    .map(value => String(value).padStart(2, '0')).join('/')
  const [items, update] = useState([])
  const [people, savePeople] = useState([])
  const [sales, saveSales] = useState([])
  const [history, record] = useState([])
  const [production, produce] = useState([])
  const [entries, post] = useState([])
  const [profile, saveProfile] = useState({})
  const [session, setSession] = useState(null)
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState(null)
  const active = React.useRef(false)
  const account = React.useRef(null)
  const [syncInfo, reportSync] = useState({ state: 'idle' })
  const local = session?.id === store.localId
  const settingsJSON = JSON.stringify(Object.fromEntries(Object.entries(v).filter(([key]) =>
    preferenceKeys.includes(key) || /^task\d+$/.test(key))))
  // Evita serializar o estoque e todas as fotos a cada tecla digitada.
  const snapshot = React.useMemo(() => JSON.stringify({
    items, people, sales, history, production, entries, settings: JSON.parse(settingsJSON),
  }), [items, people, sales, history, production, entries, settingsJSON])
  const dirty = session && snapshot !== session.saved
  const ledger = [
    ...sales.filter(x => !x.due || x.received).map(x => ({
      name: 'Venda • ' + x.client, amount: total(x.cart), day: x.received || x.day,
    })),
    ...entries,
  ]
  function restore(data) {
    update(data.items)
    savePeople(data.people)
    saveSales(data.sales)
    record(data.history)
    produce(data.production)
    post(data.entries)
    set(data.settings)
    // MySQL pode reordenar as chaves do JSON.
    return JSON.stringify(Object.fromEntries(Object.keys(emptyCompany).map(k => [k, data[k]])))
  }
  function close() {
    account.current = null
    setSession(null)
    restore(emptyCompany)
    saveProfile({})
    setFailure(null)
    reportSync({ state: 'idle' })
    root(5)
  }
  const logout = () => run(async () => {
    await store.forget()
    close()
  })
  async function run(action) {
    if (active.current) return
    active.current = true
    setBusy(true)
    try {
      await action()
    } catch (error) {
      if (error.status === 401 && session) reportSync({ state: 'expired' })
      Alert.alert('Não foi possível concluir', error.message)
    } finally {
      active.current = false
      setBusy(false)
    }
  }
  function enter(auth, row, page = 18) {
    const saved = restore(JSON.parse(row.snapshot))
    account.current = auth
    setSession({ ...auth, saved })
    saveProfile(JSON.parse(row.profile))
    reportSync({ state: auth.id === store.localId ? 'local' : store.pending(row) ? 'pending' : 'idle' })
    setFailure(null)
    root(page)
  }
  async function loadCompany({ token, user }, page = 18) {
    const auth = { id: user.id, token }
    let row = store.read(user.id)
    if (!row) {
      const remote = await request('/company', token)
      row = store.create(user.id, profileOf(user), remote.payload || emptyCompany, remote.revision)
    } else {
      store.saveProfile(user.id, profileOf(user))
      row = store.read(user.id)
    }
    await store.remember(auth)
    enter(auth, row, page)
  }
  const openLocal = (creating = false) => run(async () => {
    const auth = { id: store.localId }
    let row = store.read(auth.id)
    if (!row && !creating) return go(6, { name: '', business: '' })
    if (!row) {
      if (!v.name?.trim() || !v.business?.trim()) return Alert.alert('Informe seu nome e sua empresa.')
      row = store.create(auth.id, profileOf({ name: v.name.trim(), business_name: v.business.trim() }), emptyCompany)
    }
    await store.remember(auth)
    enter(auth, row)
  })
  function persist() {
    try {
      store.save(session.id, snapshot)
      setSession({ ...session, saved: snapshot })
      setFailure(null)
      if (!local && !['conflict', 'expired'].includes(syncInfo.state)) reportSync({ state: 'pending' })
    } catch (error) {
      setFailure(error.message)
    }
  }
  React.useLayoutEffect(() => {
    if (dirty && !failure && !busy) persist()
  }, [snapshot, session, failure, busy])

  async function synchronize() {
    const auth = account.current
    if (!auth || auth.id === store.localId) return
    try {
      const result = await store.sync(auth)
      if (account.current === auth) reportSync(result)
    } catch (error) {
      if (account.current !== auth) return
      const state = error.status === 401 ? 'expired'
        : [400, 403, 404, 413, 422].includes(error.status) ? 'error' : 'offline'
      reportSync({ state, message: error.message })
    }
  }
  useEffect(() => {
    if (!session || local || ['conflict', 'expired', 'error'].includes(syncInfo.state)) return
    const trySync = () => { void synchronize() }
    const timer = setTimeout(trySync, 400)
    const periodic = setInterval(trySync, 60000)
    const network = Network.addNetworkStateListener(event => {
      if (event.isConnected === false) reportSync({ state: 'offline' })
      else trySync()
    })
    const app = AppState.addEventListener('change', state => {
      if (state === 'active') trySync()
    })
    return () => {
      clearTimeout(timer)
      clearInterval(periodic)
      network.remove()
      app.remove()
    }
  }, [session, ['conflict', 'expired', 'error'].includes(syncInfo.state)])
  const applyCopy = keepLocal => {
    const row = store.read(session.id)
    if (syncInfo.state === 'newer' && store.pending(row)) return synchronize()
    try {
      store.resolve(session.id, syncInfo.remote, keepLocal)
    } catch (error) {
      return Alert.alert('Falha ao atualizar os dados locais', error.message)
    }
    if (keepLocal) {
      reportSync({ state: 'pending' })
      void synchronize()
    } else enter(account.current, store.read(session.id))
  }
  // Atualizações remotas não devem interromper formulários em edição.
  useEffect(() => {
    if (session && p === 18 && !dirty && !busy && syncInfo.state === 'newer')
      applyCopy(false)
  }, [p, syncInfo, dirty, busy, session])
  const statusText = {
    local: 'Somente neste celular',
    idle: 'Verificando sincronização…',
    pending: 'Alterações pendentes',
    offline: 'Offline • dados no celular',
    expired: 'Entre novamente para sincronizar',
    conflict: 'Conflito de versões',
    error: 'Falha ao sincronizar',
    newer: 'Atualização disponível',
    ok: 'Sincronizado',
  }[syncInfo.state]
  const renew = () => run(async () => {
    const result = await request('/auth/login', null, {
      login: v.syncLogin, password: v.passSync,
    })
    if (result.user.id !== session.id) throw new Error('Entre com a mesma conta desta empresa.')
    await loadCompany(result)
  })
  const authenticate = register => run(async () => {
    const credentials = register ? {
      name: v.name, phone: v.phone, email: v.email, password: v.passSignup,
      business_name: v.business.trim(), accepted_terms: v.accepted,
    } : { login: v.login, password: v.password }
    const result = await request(register ? '/auth/register' : '/auth/login', null, credentials)
    if (register) {
      set({ login: v.email || v.phone })
      root(5)
    }
    await loadCompany(result, register ? 14 : 18)
    if (register) patch({ business: result.user.business_name })
  })
  const editProfile = (fields, next) => run(async () => {
    const user = local ? {
      name: profile.name, email: profile.email, phone: profile.phone,
      business_name: profile.business, city: profile.city, state: profile.state, ...fields,
    } : (await request('/auth/me', session.token, fields, 'PUT')).user
    const nextProfile = profileOf(user)
    store.saveProfile(session.id, nextProfile)
    saveProfile(nextProfile)
    next()
  })
  const recover = (step) => run(async () => {
    if (step === 7) {
      await request('/auth/forgot', null, { login: v.login })
      if (p === 7) go(8)
      else Alert.alert('Solicitação enviada.')
    } else if (step === 8) {
      const result = await request('/auth/verify-code', null, { login: v.login, code: v.code })
      go(9, { resetToken: result.reset_token, code: '' })
    } else {
      await request('/auth/reset', null, { reset_token: v.resetToken, new_password: v.passNew })
      set({})
      root(10)
    }
  })
  const products = items.filter((x) => !x.raw),
    materials = items.filter((x) => x.raw),
    low = items.filter((x) => x.qty < x.min)
  const go = (n, values = {}) => {
    open(null)
    search('')
    patch({ error: '', index: null, ...values })
    nav((a) => [...a, n])
  }
  const root = (n, values = {}) => {
    open(null)
    search('')
    patch({ error: '', ...values })
    nav([n])
  }
  const back = () => {
    open(null)
    search('')
    patch({ error: '' })
    nav((a) => (a.length > 1 ? a.slice(0, -1) : [session ? 18 : 5]))
  }
  useEffect(() => {
    if (p === 1) {
      let cancelled = false
      store.resume().then(result => {
        if (cancelled) return
        if (result) enter(result.auth, result.row)
        else root(2)
      }).catch(error => {
        if (cancelled) return
        Alert.alert('Falha ao abrir os dados locais', error.message)
        root(5)
      })
      return () => { cancelled = true }
    }
  }, [p])
  useEffect(() => {
    const h = BackHandler.addEventListener('hardwareBackPress', () => {
      if (stack.length === 1 && [1, 2, 5, 18].includes(p)) return false
      back()
      return true
    })
    return () => h.remove()
  }, [stack])
  const btn = (label, on, outline = false, color = purple, icon) => (
    <Button {...{ label, on, outline, color, icon }} />
  )
  const link = (label, on, c = purple) => (
    <Tap on={on} hitSlop={6}>
      <T c={c} b size={14} style={center}>
        {label}
      </T>
    </Tap>
  )
  const title = (t) => (
    <T b size={22}>
      {t}
    </T>
  )
  const note = (t) => (
    <T c={gray} style={{ lineHeight: 23 }}>
      {t}
    </T>
  )
  const field = (label, k, hint = '', type = 'default') => (
    <Field
      {...{ label, hint, type }}
      password={k.startsWith('pass')}
      value={v[k]}
      change={(a) => patch({ [k]: a, error: '' })}
    />
  )
  const amount = (label, k) => field(label, k, '0,00', 'decimal-pad')
  const find = (hint) => (
    <View style={flex}>
      <Field search hint={hint} value={q} change={search} />
    </View>
  )
  const matches = (x) => normalize(x).includes(normalize(q))
  const row = (label, icon, on, sub, c = ink) => (
    <Tap
      key={label}
      on={on}
      style={[
        s.row,
        {
          minHeight: 54,
          borderBottomWidth: 0.6,
          borderColor: line,
          paddingVertical: 9,
        },
      ]}
    >
      {icon && <I name={icon} c={c} size={19} />}
      <View style={flex}>
        <T c={c}>{label}</T>
        {!!sub && (
          <T size={13} c={gray}>
            {sub}
          </T>
        )}
      </View>
      <I name="chevron-right" size={17} />
    </Tap>
  )
  const menu = (rows) => (
    <View style={[s.card, { paddingVertical: 0 }]}>
      {rows.map(([t, i, n, d]) =>
        row(t, i, typeof n === 'function' ? n : () => go(n), d),
      )}
    </View>
  )
  const pair = (a, b, c = ink) => (
    <View key={a} style={[s.row, { justifyContent: 'space-between' }]}>
      <T style={{ flexShrink: 1 }}>{a}</T>
      <T b c={c} style={{ maxWidth: '60%' }}>
        {b}
      </T>
    </View>
  )
  const box = (...children) => (
    <View style={[s.card, gap]}>{React.Children.toArray(children)}</View>
  )
  const choices = (label, k, list, multi = false) => (
    <View style={{ gap: 9 }}>
      {!!label && <T b>{label}</T>}
      <View style={[s.row, { flexWrap: 'wrap' }]}>
        {list.map((a) => {
          const val = v[k] || [],
            active = multi ? val.includes(a) : val === a
          return (
            <Tap
              key={a}
              on={() =>
                patch({
                  [k]: multi
                    ? active
                      ? val.filter((x) => x !== a)
                      : [...val, a]
                    : a,
                })
              }
              style={[
                s.input,
                s.center,
                {
                  minHeight: 41,
                  borderColor: active ? purple : line,
                  backgroundColor: active ? '#F1EBFF' : 'white',
                },
              ]}
            >
              <T size={14} c={active ? purple : ink}>
                {a}
              </T>
            </Tap>
          )
        })}
      </View>
    </View>
  )
  const choose = (label, options, select, filter = false) =>
    open({ label, options, select, filter })
  const select = (
    label,
    k,
    options,
    icon = 'chevron-down',
    hint = 'Selecione',
  ) => (
    <View style={{ gap: 7 }}>
      <T b size={14}>
        {label}
      </T>
      <Tap
        on={() =>
          choose(
            label,
            options,
            (a) => patch({ [k]: a }),
            options.length > 6 || icon !== 'chevron-down',
          )
        }
        style={[s.row, s.input]}
      >
        <T style={flex} c={v[k] ? ink : gray}>
          {v[k] || hint}
        </T>
        <I name={icon} size={19} />
      </Tap>
    </View>
  )
  const photo = (key, source) => (
    <Tap
      style={[
        s.center,
        {
          alignSelf: 'center',
          width: 94,
          height: 94,
          borderRadius: 47,
          backgroundColor: '#EEECE8',
        },
      ]}
      on={() =>
        choose(
          'Adicionar foto',
          ['Tirar foto', 'Escolher da galeria', 'Remover foto'],
          async (a) => {
            if (a === 'Remover foto') {
              patch({ [key]: null })
              return
            }
            try {
              const camera = a === 'Tirar foto'
              if (
                camera &&
                !(await Picker.requestCameraPermissionsAsync()).granted
              )
                return Alert.alert('Permita o acesso à câmera.')
              const result = await (
                camera
                  ? Picker.launchCameraAsync
                  : Picker.launchImageLibraryAsync
              )({ allowsEditing: true, aspect: [1, 1], quality: 0.45, base64: true })
              if (!result.canceled) {
                const data = result.assets[0].base64
                if (!data || data.length > 750000) return Alert.alert('Escolha uma foto menor.')
                patch({ [key]: { uri: 'data:image/jpeg;base64,' + data } })
              }
            } catch {
              Alert.alert('Não foi possível abrir a foto.')
            }
          },
        )
      }
    >
      {source ? (
        <Image
          source={source}
          style={{ width: 94, height: 94, borderRadius: 47 }}
        />
      ) : (
        <I name="camera" size={30} />
      )}
    </Tap>
  )
  const confirm = (label, desc, on, action = 'Confirmar') =>
    Alert.alert(label, desc, [
      { text: 'Voltar', style: 'cancel' },
      { text: action, onPress: on },
    ])
  const metrics = (arr) => (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        rowGap: 15,
      }}
    >
      {arr.map(([a, b, c, on, chart]) => (
        <Tap
          key={a}
          on={on}
          style={[
            s.card,
            s.center,
            {
              width: '48%',
              minHeight: chart ? 158 : 124,
              gap: 15,
              paddingHorizontal: 6,
            },
          ]}
        >
          <T size={14}>{a}</T>
          <T b size={22} c={c} adjustsFontSizeToFit numberOfLines={1}>
            {b}
          </T>

        </Tap>
      ))}
    </View>
  )
  const newProduct = () =>
    go(23, {
      itemName: '',
      price: '',
      cost: '',
      qty: '',
      min: '',
      category: categories[0],
      unit: 'un',
      itemPhoto: null,
    })
  const newSale = () =>
    products.length === 0 ? Alert.alert('Cadastre um produto antes de vender.') : go(46, {
      cart: [],
      client: '',
      product: '',
      payment: '',
      count: 1,
      due: '',
    })
  const productRows = (list, stock = false) =>
    list
      .filter((x) => matches(x.name))
      .map((x) => (
        <Tap
          key={x.id}
          style={[s.row, s.card, { padding: 10 }]}
          on={() => go(x.raw ? 35 : 22, { id: x.id })}
        >
          <Thumb item={x} />
          <View style={[flex, { gap: 4 }]}>
            <T b>{x.name}</T>
            {!stock && (
              <T b c={green}>
                {money(x.price)}
              </T>
            )}
            <T size={14}>
              Estoque: {x.qty} {x.unit}
            </T>
            {stock && (
              <T size={13} c={gray}>
                Mínimo: {x.min} {x.unit}
              </T>
            )}
          </View>
          {stock && (
            <View
              style={{
                height: 12,
                width: 12,
                borderRadius: 6,
                backgroundColor: x.qty < x.min ? red : green,
              }}
            />
          )}
        </Tap>
      ))
  let heading = '',
    add,
    body
  if (p < 54)
    ({ heading, add, body } = firstScreens({
      p,
      v,
      patch,
      nav,
      stack,
      go,
      root,
      back,
      btn,
      link,
      title,
      note,
      field,
      amount,
      find,
      row,
      menu,
      pair,
      box,
      choices,
      choose,
      select,
      photo,
      authenticate, openLocal, editProfile, recover, inPeriod, parseDate,
      confirm,
      metrics,
      newProduct,
      newSale,
      productRows,
      items,
      update,
      products,
      materials,
      low,
      people,
      sales,
      saveSales,
      history,
      record,
      production,
      produce,
      profile,

      categories,
      payments,
      money,
      num,
      date,
      total,
    }))
  else
    switch (p) {
      case 54:
      case 57: {
        const supplier = p === 57
        heading = supplier ? 'Fornecedores' : 'Clientes'
        add = () =>
          go(p + 2, { contact: '', tel: '', town: '', obs: '', sells: '' })
        body = (
          <>
            {find('Buscar ' + (supplier ? 'fornecedor' : 'cliente'))}
            {people
              .filter((x) => x.supplier === supplier && matches(x.name))
              .map((a, i) => (
                <View key={i}>
                  {row(a.name, 'user', () => go(p + 1, { person: a }), a.phone)}
                </View>
              ))}
          </>
        )
        break
      }
      case 55:
      case 58: {
        const a = v.person
        heading = p === 55 ? 'Cliente' : 'Fornecedor'
        body = (
          <>
            {title(a.name)}
            {box(
              pair('Telefone', a.phone || '—'),
              pair('Cidade', a.city || '—'),
              a.sells && pair('O que vende', a.sells),
              note(a.note),
            )}
            {btn(
              'Editar',
              () =>
                go(p + 1, {
                  contact: a.name,
                  tel: a.phone,
                  town: a.city,
                  obs: a.note,
                  sells: a.sells,
                }),
              true,
            )}
            {p === 55 && (
              <>
                {btn('Nova venda', () => {
                  newSale()
                  patch({ client: a.name })
                })}
                {title('Últimas compras')}
                {sales
                  .filter((x) => x.client === a.name)
                  .map((x, i) => (
                    <View key={i}>{pair(x.day, money(total(x.cart)))}</View>
                  ))}
              </>
            )}
          </>
        )
        break
      }
      case 56:
      case 59: {
        const supplier = p === 59,
          edit = stack.at(-2) === p - 1
        heading =
          (edit ? 'Editar ' : 'Novo ') + (supplier ? 'fornecedor' : 'cliente')
        body = (
          <>
            {field('Nome', 'contact', 'Digite o nome')}
            {field('Telefone', 'tel', '(00) 00000-0000', 'phone-pad')}
            {supplier && field('O que vende', 'sells')}
            {field('Comunidade ou cidade', 'town')}
            {field('Observação', 'obs')}
            {btn('Salvar', () => {
              if (!v.contact?.trim()) return Alert.alert('Informe o nome.')
              const a = {
                supplier,
                name: v.contact,
                phone: v.tel,
                city: v.town,
                note: v.obs,
                sells: v.sells,
              }
              savePeople(
                edit
                  ? people.map((x) => (x === v.person ? a : x))
                  : [a, ...people],
              )
              patch({
                person: a,
                ...(stack.at(-2) === 46 ? { client: a.name } : {}),
              })
              back()
            })}
          </>
        )
        break
      }
      case 60: {
        heading = 'Financeiro'
        add = () =>
          choose('Novo lançamento', ['Receita', 'Despesa'], (a) =>
            go(a === 'Receita' ? 62 : 61, {
              amount: '',
              description: '',
              day: date,
              method: 'Dinheiro',
              kind: '',
            }),
          )
        const sum = (sign) =>
          ledger.reduce(
            (a, x) => a + (sign * x.amount > 0 ? Math.abs(x.amount) : 0),
            0,
          )
        body = (
          <>
            {[
              ['Receitas', 'arrow-up', green, money(sum(1)), 91],
              ['Despesas', 'arrow-down', red, money(sum(-1)), 92],
              ['Contas', 'list', '#BC7300', 'A receber', 63],
              [
                'Fluxo de Caixa',
                'trending-up',
                purple,
                money(sum(1) - sum(-1)),
                93,
              ],
            ].map(([a, i, c, d, n]) => (
              <Tap
                key={a}
                style={[s.row, s.card, { gap: 16, paddingVertical: 21 }]}
                on={() => go(n)}
              >
                <View
                  style={[
                    s.center,
                    {
                      backgroundColor: c + '12',
                      width: 54,
                      height: 54,
                      borderRadius: 27,
                    },
                  ]}
                >
                  <I name={i} c={c} size={30} />
                </View>
                <View style={[flex, { gap: 4 }]}>
                  <T b size={17}>
                    {a}
                  </T>
                  <T size={n === 63 ? 15 : 21} c={n === 63 ? ink : c}>
                    {d}
                  </T>
                </View>
                <I name="chevron-right" />
              </Tap>
            ))}
            {link('Dica financeira', () => go(66))}
          </>
        )
        break
      }
      case 91:
      case 92:
      case 93:
        heading = ['Receitas', 'Despesas', 'Fluxo de caixa'][p - 91]
        add = () =>
          go(p === 92 ? 61 : 62, {
            amount: '',
            description: '',
            day: date,
            method: 'Dinheiro',
            kind: '',
          })
        body = ledger
          .filter((x) => p === 93 || x.amount > 0 === (p === 91))
          .map((x, i) => (
            <View key={i} style={s.card}>
              {pair(x.name, money(x.amount), x.amount > 0 ? green : red)}
              {note(x.day || 'Este mês')}
            </View>
          ))
        break
      case 61:
      case 62:
        heading = p === 61 ? 'Anotar um gasto' : 'Anotar entrada'
        body = (
          <>
            {amount('Quanto foi?', 'amount')}
            {select(
              'Tipo',
              'kind',
              p === 61
                ? [
                    'Matéria-prima',
                    'Embalagem',
                    'Transporte',
                    'Ferramentas',
                    'Água e luz',
                    'Outros',
                  ]
                : ['Venda', 'Feira', 'Serviço', 'Outras'],
            )}
            {field('Descrição', 'description')}
            {field('Data', 'day')}
            {select('Forma de pagamento', 'method', payments)}
            {btn('Salvar', () => {
              if (!parseDate(v.day)) return Alert.alert('Use DD/MM/AAAA.')
              if (num(v.amount) <= 0) return Alert.alert('Informe o valor.')
              post([
                {
                  name: v.description || v.kind || heading,
                  amount: num(v.amount) * (p === 61 ? -1 : 1),
                  day: v.day, method: v.method, kind: v.kind,
                },
                ...entries,
              ])
              back()
            })}
          </>
        )
        break
      case 63:
      case 64: {
        const bills = sales.filter(x => x.due && !x.received)
          .map(x => [x.client, total(x.cart), x.due, x.id])
        heading = 'Contas a receber'
        const a = v.bill
        body =
          p === 63 ? (
            <>

              {box(pair('Total', money(bills.reduce((n, x) => n + x[1], 0))))}
              {bills.map((b, i) => (
                <View key={i}>
                  {row(
                    b[0],
                    'calendar',
                    () => go(64, { bill: b }),
                    money(b[1]) + ' • Vence em ' + b[2],
                  )}
                </View>
              ))}
            </>
          ) : (
            <>
              {title(a[0])}
              {box(pair('Valor', money(a[1])), pair('Vencimento', a[2]))}
              {btn('Marcar como recebido', () =>
                confirm(
                  'Confirmar ' + ('recebimento') + '?',
                  money(a[1]),
                  () => {
                    saveSales(sales.map(x => x.id === a[3] ? { ...x, received: date } : x))
                    back()
                  },
                ),
              )}
            </>
          )
        break
      }
      case 66:
        heading = 'Dica financeira'
        body = box(
          title('Quanto custa cada peça?'),
          note(
            'Some os materiais, a embalagem, o transporte e o tempo de trabalho. Divida pelo número de peças para calcular o custo por unidade.',
          ),
          btn('Entendi', back),
        )
        break
      case 67: {
        const period = v.period || 'Este mês',
          report = v.report || 'Resumo'
        heading = 'Relatórios'
        const within = x => inPeriod(x.day, period)
        const orders = sales.filter(within)
        const made = production.filter(within)
        const lines = orders.flatMap(x => x.cart)
        const revenue = total(lines)
        const margin = lines.reduce((n, x) => n + (x.price - x.cost) * x.count, 0)
        const cash = ledger.filter(within)
        const income = cash.reduce((n, x) => n + Math.max(0, x.amount), 0)
        const expenses = cash.reduce((n, x) => n - Math.min(0, x.amount), 0)
        const data = [revenue, margin, orders.length]
        const exportMenu = () => Share.share({ message: [
          profile.business, period, 'Vendas ' + money(revenue), 'Lucro bruto ' + money(margin),
          'Entradas ' + money(income), 'Saídas ' + money(expenses),
        ].join('\n') })
        body = (
          <>
            <View style={{ gap: 7 }}>
              <T b>Período</T>
              <Tap
                style={[s.row, s.input]}
                on={() =>
                  choose(
                    'Escolher período',
                    [
                      'Hoje',
                      'Esta semana',
                      'Este mês',
                      'Mês passado',
                      'Últimos 3 meses',
                      'Escolher datas',
                    ],
                    (a) =>
                      a === 'Escolher datas' ? go(73) : patch({ period: a }),
                  )
                }
              >
                <T style={flex}>{period}</T>
                <I name="chevron-down" />
              </Tap>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ flexGrow: 0 }}
              contentContainerStyle={s.row}
            >
              {['Resumo', 'Vendas', 'Produção', 'Dinheiro', 'Estoque'].map(
                (a) => (
                  <Tap
                    key={a}
                    style={{
                      padding: 6,
                      borderBottomWidth: 2,
                      borderColor: a === report ? purple : 'transparent',
                    }}
                    on={() => patch({ report: a })}
                  >
                    <T b c={a === report ? purple : gray}>
                      {a}
                    </T>
                  </Tap>
                ),
              )}
            </ScrollView>
            {report === 'Resumo'
              ? metrics([
                  [
                    'Vendas',
                    money(data[0]),
                    ink,
                    () => patch({ report: 'Vendas' }),
                    true,
                  ],
                  [
                    'Lucro bruto',
                    money(data[1]),
                    green,
                    () => patch({ report: 'Dinheiro' }),
                    true,
                  ],
                  ['Pedidos', data[2], ink, () => go(41)],
                  ['Ticket médio', money(data[2] ? revenue / data[2] : 0), ink, () => go(41)],
                ])
              : report === 'Vendas'
                ? box(
                    pair('Vendas', money(revenue)),
                    ...orders.map((x, i) => <View key={i}>{pair(x.day + ' • ' + x.payment, money(total(x.cart)))}</View>),
                  )
                : report === 'Produção'
                  ? box(
                      pair('Produções', made.length),
                      ...made.map(({ summary: a }, i) => <T key={i}>{a}</T>),
                    )
                  : report === 'Dinheiro'
                    ? box(
                        pair('Receitas', money(income), green),
                        pair('Despesas', money(expenses), red),
                        pair('Saldo', money(income - expenses), green),
                      )
                    : box(
                        pair('Itens', items.length),
                        pair('Acabando', low.length, red),
                        ...productRows(low, true),
                      )}
            {btn('Compartilhar resumo', exportMenu, true, green, 'share-2')}
          </>
        )
        break
      }
      case 73:
        heading = 'Escolher datas'
        body = (
          <>
            {field('De', 'from', 'DD/MM/AAAA')}
            {field('Até', 'to', 'DD/MM/AAAA')}
            {btn('Aplicar', () => {
              if (parseDate(v.from) <= parseDate(v.to)) {
                patch({ period: v.from + ' – ' + v.to })
                back()
              } else Alert.alert('Confira as datas e a ordem do período.')
            })}
          </>
        )
        break
      case 75:
        heading = 'Mais'
        body = (
          <>
            {menu([
              ['Meu perfil', 'user', 76, profile.name],
              ['Clientes', 'users', 54],
              ['Fornecedores', 'briefcase', 57],
              ['Categorias', 'tag', 94],
              ['Meios de pagamento', 'credit-card', 95],
              ['Meios de venda', 'shopping-bag', 96],
              ['Tarefas', 'check-square', 97],
            ])}
            {menu([
              ['Produção', 'scissors', 36],
              ['Estoque / Materiais', 'package', 29],
              ['Financeiro', 'dollar-sign', 60],
              ['A receber', 'calendar', 63],
              ['Configurações', 'settings', 80],
              ['Sincronização', 'cloud', 98],
              ['Ajuda', 'help-circle', 83],
            ])}
          </>
        )
        break
      case 76:
        body = (
          <>
            {photo(
              'avatar',
              v.avatar,
            )}
            <View style={s.center}>
              {title(profile.name)}
              <T>{profile.email}</T>
            </View>
            {menu([
              ['Meus dados', 'user', () => go(77, profile)],
              ['Minha empresa', 'home', () => go(79, { ...profile, street: v.address })],
              ['Configurações', 'settings', 80],
              ['Ajuda', 'help-circle', 83],
              ['Sobre o app', 'info', 81],
            ])}
            <View style={flex} />
            {btn(
              'Sair da conta',
              () =>
                confirm(
                  'Sair da conta?',
                  local ? 'A empresa continuará acessível sem senha neste aparelho.' :
                    'Para entrar novamente você precisará de internet. As alterações locais serão mantidas para a mesma conta.',
                  logout,
                  'Sair',
                ),
              true,
              red,
            )}
          </>
        )
        break
      case 77:
      case 79: {
        const fields =
          p === 77
            ? [
                ['Nome completo', 'name'],
                ['E-mail', 'email'],
                ['Telefone', 'phone'],
              ]
            : [
                ['Nome do negócio', 'business'],
                ['Cidade', 'city'],
                ['UF', 'state'],
                ['Endereço', 'street'],
              ]
        heading = p === 77 ? 'Meus dados' : 'Minha empresa'
        body = (
          <>
            {p === 79 && photo('logo', v.logo)}
            {fields.map(([a, k]) => (
              <View key={k}>{field(a, k)}</View>
            ))}
            {btn('Salvar', () => {
              if (!v[fields[0][1]]) return Alert.alert('Informe o nome.')
              editProfile(p === 77
                ? { name: v.name, email: v.email, phone: v.phone }
                : { business_name: v.business, city: v.city, state: v.state?.toUpperCase() },
                () => { if (p === 79) patch({ address: v.street }); back() })
            })}
          </>
        )
        break
      }
      case 78:
        heading = 'Alterar senha'
        body = (
          <>
            {field('Senha atual', 'passCurrent')}
            {field('Nova senha', 'passNew')}
            {field('Repita a nova senha', 'passAgain')}
            {btn('Salvar', () => {
              if (v.passNew?.length >= 6 && v.passNew === v.passAgain) {
                run(async () => {
                  await request('/auth/change-password', session.token, {
                    current_password: v.passCurrent, new_password: v.passNew,
                  })
                  patch({ passCurrent: '', passNew: '', passAgain: '' })
                  back()
                })
              } else
                Alert.alert('Confira as senhas. Use pelo menos 6 caracteres.')
            })}
          </>
        )
        break
      case 80:
        heading = 'Configurações'
        body = (
          <>
            {choices('Tamanho da letra', 'size', [
              'Normal',
              'Grande',
              'Muito grande',
            ])}
            {[
              'Mais contraste',

            ].map((a) => (
              <View key={a} style={s.row}>
                <T style={flex}>{a}</T>
                <Switch
                  value={!!v[a]}
                  onValueChange={(b) => patch({ [a]: b })}
                />
              </View>
            ))}
            {menu([
              ...(!local ? [['Alterar minha senha', 'lock', 78]] : []),
              ['Termos e privacidade', 'file-text', 13],
            ])}
            {link('Apagar minha conta', () => confirm(
              'Excluir a empresa?', 'Todos os registros serão apagados permanentemente.',
              () => run(async () => {
                if (!local) await request('/auth/me', session.token, null, 'DELETE')
                store.remove(session.id)
                await store.forget()
                close()
              }), 'Excluir'), red)}
          </>
        )
        break
      case 81:
        heading = 'Sobre o app'
        body = (
          <>
            <Brand />
            {note(
              'DecoraCerto • Versão 1.0\nOrganize seus produtos, sua produção e suas vendas.',
            )}
            {menu([
              ['Termos e privacidade', 'file-text', 13],
              ['Ajuda', 'help-circle', 83],
            ])}
          </>
        )
        break
      case 83:
        heading = 'Ajuda'
        body = (
          <>
            {find('Digite sua dúvida')}
            {menu(
              [
                ['Como registrar uma venda', 'shopping-bag', 84],
                ['Como cadastrar um produto', 'package', newProduct],
                ['Como registrar uma produção', 'scissors', 36],
                ['Como ver meu lucro', 'bar-chart-2', 67],
                ['Perguntas frequentes', 'help-circle', 85],
                ['Sem internet', 'wifi-off', 86],
                ['Erro ao carregar', 'alert-circle', 87],
              ].filter(([a]) => matches(a)),
            )}

          </>
        )
        break
      case 84:
        heading = 'Como registrar uma venda'
        body = (
          <>
            {[
              'Toque em Nova venda no início.',
              'Escolha um cliente ou venda avulsa.',
              'Adicione os produtos e quantidades.',
              'Selecione o pagamento.',
              'Confira o total e confirme a venda.',
            ].map((a, i) => (
              <T key={a}>
                {i + 1}. {a}
              </T>
            ))}
            {btn('Nova venda', newSale)}
          </>
        )
        break
      case 85:
        heading = 'Perguntas frequentes'
        body = box(
          title('Posso usar sem internet?'),
          note('Sim. Os registros ficam no aparelho e a sessão é reaberta sem internet. Para uma conta conectada, o primeiro acesso e o retorno após sair exigem conexão.'),
          title('Onde vejo o estoque?'),
          note('Abra Mais e escolha Estoque / Materiais.'),
          title('Posso cancelar uma venda?'),
          note('Em Vendas, toque na venda e escolha Cancelar venda.'),
        )
        break
      case 86:
      case 87:
        heading = p === 86 ? 'Sem internet' : 'Algo deu errado'
        body = (
          <>
            <I
              name={p === 86 ? 'wifi-off' : 'alert-circle'}
              size={64}
              c={purple}
            />
            {note(
              p === 86
                ? 'Confira o sinal do celular ou a conexão Wi-Fi.'
                : 'Não foi possível carregar os dados.',
            )}
            {btn('Tentar de novo', back)}
          </>
        )
        break
      case 94:
      case 95:
      case 96:
      case 97: {
        heading = [
          'Categorias',
          'Meios de pagamento',
          'Meios de venda',
          'Tarefas',
        ][p - 94]
        const list =
          v[p] ||
          [
            categories,
            payments,
            ['Feira', 'Loja', 'WhatsApp'],
            [],
          ][p - 94]
        add = () => go(99, { newName: '', target: p, list })
        body = list.map((a, i) => (
          <View key={i}>
            {row(
              a,
              p === 97 ? (v['task' + i] ? 'check-square' : 'square') : 'tag',
              () =>
                p === 97
                  ? patch({ ['task' + i]: !v['task' + i] })
                  : go(99, { newName: a, target: p, list, index: i }),
            )}
          </View>
        ))
        break
      }
      case 98:
        heading = 'Sincronização'
        body = (
          <>
            {title(statusText)}
            {local ? note('Os dados desta empresa ficam somente neste aparelho. Não há cópia no servidor.') : (
              <>
                {note('Os registros são salvos no celular. Com o app aberto, o envio é automático quando a conexão volta.')}
                {session && store.hasChanges(session.id) && note('Há alterações locais aguardando envio.')}
                {!!syncInfo.message && note(syncInfo.message)}
                {syncInfo.state === 'expired' && <>
                  {note('Sua sessão online expirou. Você pode continuar trabalhando offline.')}
                  {field('E-mail ou telefone', 'syncLogin')}
                  {field('Senha', 'passSync')}
                  {btn('Renovar acesso', renew)}
                </>}
                {syncInfo.state === 'conflict' && <>
                  {note('Outra sessão também fez alterações. Escolha uma versão completa. As duas versões não serão combinadas.')}
                  {btn('Manter este celular', () => confirm('Substituir dados do servidor?',
                    'As alterações exclusivas do servidor serão perdidas.', () => applyCopy(true)))}
                  {btn('Usar dados do servidor', () => confirm('Substituir dados deste celular?',
                    'As alterações locais ainda não enviadas serão perdidas.', () => applyCopy(false)), true)}
                </>}
                {syncInfo.state === 'newer' && btn('Carregar atualização', () => applyCopy(false))}
                {!['conflict', 'expired'].includes(syncInfo.state) && btn('Sincronizar agora', () => void synchronize(), true)}
              </>
            )}
          </>
        )
        break
      case 99:
        heading = 'Salvar item'
        body = (
          <>
            {field('Nome', 'newName')}
            {btn('Salvar', () => {
              if (!v.newName?.trim() || v.list.some((name, i) => i !== v.index && name === v.newName.trim())) return Alert.alert('Confira o nome ou escolha outro.')
              const copy = [...v.list]
              copy[v.index ?? copy.length] = v.newName.trim()
              patch({ [v.target]: copy, index: null })
              back()
            })}
          </>
        )
        break
    }
  const tab = tabs.find((a) => a[0] === p)
  const hasBar = tab || [29, 30, 60].includes(p)
  const backgroundColor = v['Mais contraste'] ? '#FFFFFF' : '#FCFAF7'
  return (
    <Scale.Provider
      value={v.size === 'Grande' ? 1.12 : v.size === 'Muito grande' ? 1.24 : 1}
    >
      <SafeAreaView
        style={[flex, { backgroundColor }]}
        edges={['left', 'right', 'bottom']}
      >
        <SafeAreaView
          edges={['top']}
          style={{ backgroundColor: p === 18 ? purple : backgroundColor }}
        />
        <Modal visible={Boolean(busy || dirty || failure)} transparent onRequestClose={() => {}}>
          <View style={[flex, s.center, { backgroundColor: '#0006', padding: 24 }]}>
            {failure && !busy ? box(
              title('Falha ao salvar no celular'), note(failure),
              btn('Tentar novamente', persist),
              btn('Voltar à última gravação', () => confirm('Descartar alterações não salvas?',
                'A última gravação no celular será restaurada.',
                () => enter(account.current, store.read(session.id))), true),
            ) : box(note(dirty ? 'Salvando…' : 'Aguarde…'))}
          </View>
        </Modal>
        <StatusBar barStyle={p === 18 ? 'light-content' : 'dark-content'} />
        {session && p >= 18 && p !== 98 && (
          <Tap on={() => go(98, { index: v.index })} style={[s.row, { paddingVertical: 7, justifyContent: 'center' }]}>
            <I name={local ? 'smartphone' : syncInfo.state === 'offline' ? 'wifi-off' : 'cloud'} size={15} />
            <T size={13} c={syncInfo.state === 'ok' ? green : ink}>{statusText}</T>
          </Tap>
        )}
        <KeyboardAvoidingView
          style={flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {!!heading && (
            <View
              style={[s.row, { paddingHorizontal: 18, paddingVertical: 10 }]}
            >
              {!tab && <Circle name="arrow-left" on={back} bg="transparent" />}
              <T b size={tab ? 24 : 20} style={[flex, !tab && center]}>
                {heading}
              </T>
              {add ? (
                <Circle name="plus" on={add} />
              ) : (
                <View style={{ width: 40 }} />
              )}
            </View>
          )}
          <ScrollView
            key={p}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingTop: 18,
              paddingBottom: 26,
              flexGrow: 1,
              gap: p === 20 ? 10 : 17,
            }}
          >
            {body}
          </ScrollView>
          {hasBar && (
            <View
              style={[
                s.row,
                {
                  gap: 0,
                  backgroundColor: 'white',
                  borderTopWidth: 1,
                  borderColor: line,
                  paddingVertical: 12,
                },
              ]}
            >
              {tabs.map(([n, a, i]) => {
                const active = n === (tab ? p : 75),
                  c = active ? purple : ink
                return (
                  <Tap
                    key={a}
                    on={() => root(n)}
                    style={[s.center, flex, { gap: 5, minHeight: 44 }]}
                  >
                    <I name={i} c={c} />
                    <T
                      size={11}
                      b={active}
                      c={c}
                      adjustsFontSizeToFit
                      numberOfLines={1}
                    >
                      {a}
                    </T>
                  </Tap>
                )
              })}
            </View>
          )}
        </KeyboardAvoidingView>
        {sheet && <Sheet sheet={sheet} close={() => open(null)} />}
      </SafeAreaView>
    </Scale.Provider>
  )
}
function Sheet({ sheet, close }) {
  const [query, change] = useState('')
  return (
    <Modal transparent visible animationType="slide" onRequestClose={close}>
      <KeyboardAvoidingView
        style={{
          flex: 1,
          justifyContent: 'flex-end',
          backgroundColor: '#15102455',
        }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Tap style={flex} on={close} />
        <View
          style={{
            padding: 22,
            paddingBottom: 42,
            gap: 14,
            maxHeight: '78%',
            backgroundColor: 'white',
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
          }}
        >
          <View style={s.row}>
            <T b size={20} style={flex}>
              {sheet.label}
            </T>
            <Circle name="x" on={close} />
          </View>
          {sheet.filter && (
            <Field search hint="Buscar" value={query} change={change} />
          )}
          <ScrollView keyboardShouldPersistTaps="handled">
            {sheet.options
              .filter((a) => normalize(a).includes(normalize(query)))
              .map((a, i) => (
                <Tap
                  key={i}
                  style={{
                    paddingVertical: 17,
                    borderBottomWidth: 1,
                    borderColor: line,
                  }}
                  on={() => {
                    close()
                    sheet.select(a)
                  }}
                >
                  <T size={16}>{a}</T>
                </Tap>
              ))}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}
