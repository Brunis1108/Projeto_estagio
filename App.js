import React, { useState, useEffect } from 'react'
import {
  View,
  ScrollView,
  StatusBar,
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
  Chart,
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
const initial = [
  ['Bandeja de Madeira', 60, 28, 4, 6, require('./image1.png')],
  ['Kit Porta Copos', 35, 14, 8, 3, require('./image2.png')],
  ['Vaso Decorativo', 45, 20, 15, 5, null, 'sun'],
  ['Porta Retrato', 25, 10, 12, 4, null, 'image'],
  ['Madeira', 12, 0, 20, 10, null, 'layers'],
  ['Tinta Acrílica', 8, 0, 5, 10, null, 'droplet'],
  ['Pincel', 9, 0, 12, 5, null, 'edit-2'],
  ['Cola Branca', 6, 0, 2, 5, null, 'triangle'],
].map(([name, price, cost, qty, min, photo, icon], id) => ({
  name,
  price,
  cost,
  qty,
  min,
  photo,
  icon,
  id,
  unit: id === 4 ? 'kg' : 'un',
  category: 'Artesanato',
  raw: id > 3,
}))
const contacts = [
  'Antônia Ribeiro',
  'Mercadinho da Praça',
  'Maria Souza',
  'Casa do Vidro',
  'Madeireira Central',
].map((name, i) => ({
  name,
  supplier: i > 2,
  phone: '(77) 99999-0000',
  city: 'Vitória da Conquista',
  note: '',
}))
const money = (n) =>
  'R$ ' +
  Number(n).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
const num = (v) => Number(String(v ?? '').replace(',', '.')) || 0
const date = new Date().toLocaleDateString('pt-BR')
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
  const [items, update] = useState(initial),
    [people, savePeople] = useState(contacts)
  const [sales, saveSales] = useState([
    {
      client: contacts[0].name,
      cart: [{ ...initial[0], count: 2 }],
      payment: 'Dinheiro',
      day: 'Hoje',
    },
    {
      client: 'Maria Souza',
      cart: [{ ...initial[1], count: 1 }],
      payment: 'Pix',
      day: 'Hoje',
    },
    {
      client: 'Venda avulsa',
      cart: [{ ...initial[3], count: 1 }],
      payment: 'Dinheiro',
      day: 'Ontem',
    },
  ])
  const [history, record] = useState([
    'Entrada de 10 un • Kit Porta Copos',
    'Saída de 2 un • Bandeja de Madeira',
  ])
  const [production, produce] = useState([
    'Bandeja de Madeira • 5 un',
    'Kit Porta Copos • 10 un',
  ])
  const [entries, post] = useState([
    { name: 'Vendas', amount: 2450 },
    { name: 'Materiais', amount: -1250 },
  ])
  const [profile, saveProfile] = useState({
    name: 'Artesã Criativa',
    email: 'artesa@exemplo.com',
    business: 'DecoraCerto',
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
    nav((a) => (a.length > 1 ? a.slice(0, -1) : [18]))
  }
  useEffect(() => {
    if (p === 1) {
      const id = setTimeout(() => root(2), 1300)
      return () => clearTimeout(id)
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
              )({ allowsEditing: true, aspect: [1, 1], quality: 0.8 })
              if (!result.canceled)
                patch({ [key]: { uri: result.assets[0].uri } })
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
  const demo = (label) =>
    Alert.alert(
      label,
      'Prévia do aplicativo. Esta ação será integrada posteriormente.',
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
          {chart && <Chart color={c === ink ? purple : c} />}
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
    go(46, {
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
      demo,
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
      saveProfile,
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
          entries.reduce(
            (a, x) => a + (sign * x.amount > 0 ? Math.abs(x.amount) : 0),
            0,
          )
        body = (
          <>
            {[
              ['Receitas', 'arrow-up', green, money(sum(1)), 91],
              ['Despesas', 'arrow-down', red, money(sum(-1)), 92],
              ['Contas', 'list', '#BC7300', 'A receber e a pagar', 63],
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
        body = entries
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
              if (num(v.amount) <= 0) return Alert.alert('Informe o valor.')
              post([
                {
                  name: v.description || v.kind || heading,
                  amount: num(v.amount) * (p === 61 ? -1 : 1),
                  day: v.day,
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
        const pay = v.accounts === 'A pagar'
        const bills = (
          pay
            ? [['Madeireira Central', 250, '28/12']]
            : [
                ['Dona Lúcia', 120, '20/12'],
                ['Mercadinho da Praça', 45, '26/12'],
                ...sales
                  .filter((x) => x.due)
                  .map((x) => [x.client, total(x.cart), x.due]),
              ]
        ).filter((a) => !v.paid?.includes(a.join('|')))
        heading =
          p === 63
            ? 'A receber e a pagar'
            : pay
              ? 'Conta a pagar'
              : 'Conta a receber'
        const a = v.bill
        body =
          p === 63 ? (
            <>
              {choices('', 'accounts', ['A receber', 'A pagar'])}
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
              {btn(pay ? 'Marcar como pago' : 'Marcar como recebido', () =>
                confirm(
                  'Confirmar ' + (pay ? 'pagamento' : 'recebimento') + '?',
                  money(a[1]),
                  () => {
                    patch({ paid: [...(v.paid || []), a.join('|')] })
                    post([
                      { name: a[0], amount: a[1] * (pay ? -1 : 1), day: date },
                      ...entries,
                    ])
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
        const data = {
          Hoje: [350, 180, 12],
          'Esta semana': [1320, 610, 18],
          'Este mês': [5200, 2350, 35],
          'Mês passado': [4800, 2010, 32],
          'Últimos 3 meses': [14800, 6420, 103],
        }[period] || [820, 375, 8]
        const exportMenu = () =>
          choose(
            'Exportar relatório',
            ['Planilha do Excel', 'Arquivo PDF', 'Imprimir', 'Compartilhar'],
            (a) =>
              a === 'Compartilhar'
                ? Share.share({
                    message:
                      period +
                      ' • Vendas ' +
                      money(data[0]) +
                      ' • Lucro ' +
                      money(data[1]),
                  })
                : demo(a),
          )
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
                    'Lucro',
                    money(data[1]),
                    green,
                    () => patch({ report: 'Dinheiro' }),
                    true,
                  ],
                  ['Pedidos', data[2], ink, () => go(41)],
                  ['Ticket médio', money(data[0] / data[2]), ink, () => go(41)],
                ])
              : report === 'Vendas'
                ? box(
                    title('Vendas por dia'),
                    <Chart color={purple} />,
                    pair('Vendas', money(data[0])),
                    title('Mais vendidos'),
                    pair('Kit Porta Copos', '24 un'),
                    pair('Bandeja de Madeira', '21 un'),
                    pair('Dinheiro', '55%'),
                    pair('Pix', '45%'),
                  )
                : report === 'Produção'
                  ? box(
                      pair('Produções', production.length),
                      ...production.map((a, i) => <T key={i}>{a}</T>),
                    )
                  : report === 'Dinheiro'
                    ? box(
                        pair('Receitas', money(data[0]), green),
                        pair('Despesas', money(data[0] - data[1]), red),
                        pair('Lucro', money(data[1]), green),
                      )
                    : box(
                        pair('Itens', items.length),
                        pair('Acabando', low.length, red),
                        ...productRows(low, true),
                      )}
            {btn('Exportar Excel', exportMenu, true, green, 'file-text')}
            {btn(
              'Imprimir',
              () => demo('Imprimir relatório'),
              true,
              purple,
              'printer',
            )}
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
              if (v.from && v.to) {
                patch({ period: v.from + ' – ' + v.to })
                back()
              }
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
              ['A receber e a pagar', 'calendar', 63],
              ['Configurações', 'settings', 80],
              ['Backup e sincronização', 'cloud', 98],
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
              v.avatar === undefined ? require('./image3.png') : v.avatar,
            )}
            <View style={s.center}>
              {title(profile.name)}
              <T>{profile.email}</T>
            </View>
            {menu([
              ['Meus dados', 'user', () => go(77, profile)],
              ['Minha empresa', 'home', () => go(79, profile)],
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
                  'Você voltará à tela de entrada.',
                  () => {
                    set({
                      login: v.remember ? v.login : '',
                      remember: v.remember,
                    })
                    root(5)
                  },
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
                ['Estado', 'state'],
                ['Endereço', 'address'],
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
              saveProfile({
                ...profile,
                ...Object.fromEntries(fields.map(([, k]) => [k, v[k]])),
              })
              back()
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
                patch({ passCurrent: '', passNew: '', passAgain: '' })
                back()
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
              'Avisar sobre estoque baixo',
              'Avisar quando uma conta vencer',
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
              ['Alterar minha senha', 'lock', 78],
              ['Termos e privacidade', 'file-text', 13],
            ])}
            {link('Apagar minha conta', () => demo('Apagar conta'), red)}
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
            {btn('Chamar no WhatsApp', () => demo('Atendimento'), true)}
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
          note('Esta demonstração funciona localmente depois de carregada.'),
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
            ['Comprar tinta', 'Separar encomendas'],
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
        heading = 'Backup e sincronização'
        body = (
          <>
            {note(
              'Os dados desta demonstração ficam no aparelho até o aplicativo ser reiniciado.',
            )}
            {btn('Sincronizar', () => demo('Sincronização'))}
          </>
        )
        break
      case 99:
        heading = 'Salvar item'
        body = (
          <>
            {field('Nome', 'newName')}
            {btn('Salvar', () => {
              if (!v.newName) return
              const copy = [...v.list]
              copy[v.index ?? copy.length] = v.newName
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
        <StatusBar barStyle={p === 18 ? 'light-content' : 'dark-content'} />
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
