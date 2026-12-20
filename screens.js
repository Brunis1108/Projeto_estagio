import React from 'react'
import { View, Alert, Share } from 'react-native'
import {
  T,
  I,
  Tap,
  Circle,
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
const flex = { flex: 1 },
  center = { textAlign: 'center' },
  units = ['un', 'kg', 'litro', 'dúzia', 'metro']
export function firstScreens({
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
}) {
  const current = items.find((x) => x.id === v.id),
    sale = v.sale || sales[0]
  const steps = (i, n) => (
    <View style={[s.row, { gap: 0, marginVertical: 9, paddingHorizontal: 12 }]}>
      {Array.from({ length: n }, (_, j) => (
        <React.Fragment key={j}>
          {j > 0 && (
            <View style={{ flex: 1, height: 1, backgroundColor: line }} />
          )}
          <View
            style={[
              s.center,
              {
                width: 33,
                height: 33,
                borderRadius: 18,
                backgroundColor: j < i ? purple : 'white',
                borderWidth: 1,
                borderColor: j < i ? purple : line,
              },
            ]}
          >
            <T c={j < i ? 'white' : ink}>{j + 1}</T>
          </View>
        </React.Fragment>
      ))}
    </View>
  )
  const counter = (k = 'count', label = 'Quantidade') => (
    <View style={{ gap: 7 }}>
      <T b size={14}>
        {label}
      </T>
      <View style={[s.row, s.input, { paddingHorizontal: 3 }]}>
        <Circle
          name="minus"
          bg="#F4F2EF"
          on={() => patch({ [k]: Math.max(1, num(v[k]) - 1) })}
        />
        <T b style={[flex, center]}>
          {v[k] || 1}
        </T>
        <Circle
          name="plus"
          bg="#F4F2EF"
          on={() => patch({ [k]: num(v[k] || 1) + 1 })}
        />
      </View>
    </View>
  )
  const success = (t, children) => (
    <View style={{ gap: 14, flexGrow: 1, justifyContent: 'center' }}>
      <View
        style={[
          s.center,
          {
            backgroundColor: green,
            borderRadius: 72,
            width: 132,
            height: 132,
            alignSelf: 'center',
          },
        ]}
      >
        <I name="check" size={90} c="white" />
      </View>
      <T b size={28} style={[center, { marginVertical: 12 }]}>
        {t}
      </T>
      {children}
    </View>
  )
  let heading = '',
    add,
    body
  switch (p) {
    case 1:
      body = (
        <View style={[flex, s.center]}>
          <Brand />
        </View>
      )
      break
    case 2:
    case 3:
    case 4: {
      const [icon, t, d] = [
        [
          'package',
          'Tudo da sua produção em um só lugar',
          'Anote o que você produz, o que vende e o que gasta, de um jeito fácil.',
        ],
        [
          'shopping-bag',
          'Registre suas vendas em poucos toques',
          'Escolha o cliente, o produto e pronto.',
        ],
        [
          'trending-up',
          'Saiba quanto você ganhou',
          'Veja seu lucro, seu estoque e o que está acabando.',
        ],
      ][p - 2]
      body = (
        <>
          {link('Pular', () => root(5))}
          <View style={[flex, s.center, { gap: 25 }]}>
            <I name={icon} size={95} c={purple} />
            <T b size={28} style={center}>
              {t}
            </T>
            <T style={center} size={17}>
              {d}
            </T>
            <View style={s.row}>
              {[2, 3, 4].map((n) => (
                <View
                  key={n}
                  style={{
                    width: 9,
                    height: 9,
                    backgroundColor: p === n ? purple : line,
                    borderRadius: 5,
                  }}
                />
              ))}
            </View>
          </View>
          {btn(p === 4 ? 'Começar' : 'Próximo', () =>
            p === 4 ? root(5) : go(p + 1),
          )}
        </>
      )
      break
    }
    case 5:
      body = (
        <View style={{ flexGrow: 1, justifyContent: 'center', gap: 22 }}>
          <View style={{ marginBottom: 20 }}>
            <Brand />
          </View>
          {!!v.error && <T c={red}>{v.error}</T>}
          {field(
            'E-mail ou telefone',
            'login',
            'Digite seu e-mail ou telefone',
            'email-address',
          )}
          {field('Senha', 'password', 'Digite sua senha')}
          <View
            style={[
              s.row,
              { justifyContent: 'space-between', flexWrap: 'wrap' },
            ]}
          >
            {link('Esqueceu a senha?', () => go(7))}
          </View>
          {btn('Entrar', () =>
            v.login && v.password?.length >= 6
              ? authenticate(false)
              : patch({
                  error:
                    'E-mail, telefone ou senha incorretos. Confira e tente de novo.',
                }),
          )}
          <View style={s.row}>
            <View style={[flex, { height: 1, backgroundColor: line }]} />
            <T c={gray}>ou</T>
            <View style={[flex, { height: 1, backgroundColor: line }]} />
          </View>
          {btn('Criar conta', () => go(11), true, ink)}
          {link('Usar somente neste celular', () => openLocal())}
        </View>
      )
      break
    case 6:
      heading = 'Empresa local'
      body = (
        <>
          {note('Você pode trabalhar sem internet desde o primeiro uso. Esta empresa fica apenas neste celular e não é enviada ao servidor.')}
          {note('Quem tiver acesso ao aparelho desbloqueado poderá abrir a empresa sem senha. Desinstalar o app ou limpar os dados pode apagar todos os registros.')}
          {field('Nome da empresa', 'business')}
          {field('Seu nome', 'name')}
          {btn('Criar empresa local', () => openLocal(true))}
        </>
      )
      break
    case 7:
    case 8:
    case 9:
      heading = ['Esqueceu a senha?', 'Digite o código', 'Crie uma nova senha'][
        p - 7
      ]
      body = (
        <>
          {steps(p - 6, 3)}
          {p === 7 ? (
            <>
              {note('Informe seu e-mail ou telefone para recuperar o acesso.')}
              {field(
                'E-mail ou telefone',
                'login',
                'Digite seu e-mail ou telefone',
              )}
            </>
          ) : p === 8 ? (
            <>
              {note('Digite o código enviado ao contato cadastrado.')}
              {field('Código', 'code', '000000', 'number-pad')}
              {link('Reenviar código', () => recover(7))}
            </>
          ) : (
            <>
              {field('Nova senha', 'passNew', 'Pelo menos 6 caracteres')}
              {field('Repita a nova senha', 'passAgain')}
            </>
          )}
          {btn(
            p === 7 ? 'Enviar código' : p === 8 ? 'Continuar' : 'Salvar senha',
            () =>
              (
                p === 7
                  ? v.login
                  : p === 8
                    ? /^\d{6}$/.test(v.code)
                    : v.passNew?.length >= 6 && v.passNew === v.passAgain
              )
                ? recover(p)
                : Alert.alert('Confira os dados informados.'),
          )}
        </>
      )
      break
    case 10:
      body = success(
        'Senha alterada com sucesso!',
        btn('Entrar', () => root(5, { passAgain: '', passNew: '' })),
      )
      break
    case 11:
      heading = 'Criar conta'
      body = (
        <>
          <T style={center}>Vamos começar! Preencha seus dados.</T>
          {field('Nome da empresa', 'business')}
          {field('Nome completo', 'name', 'Digite seu nome')}
          {field('E-mail', 'email', 'Digite seu e-mail', 'email-address')}
          {field('Telefone', 'phone', '(00) 00000-0000', 'phone-pad')}
          {field('Senha', 'passSignup', 'Crie uma senha')}
          {link('Termos de uso e privacidade', () => go(13))}
          <Tap style={s.row} on={() => patch({ accepted: !v.accepted })}>
            <I name={v.accepted ? 'check-square' : 'square'} />
            <T>Aceito os termos e a política de privacidade</T>
          </Tap>
          {btn('Cadastrar', () => {
            if (!v.business?.trim() || !v.accepted)
              return Alert.alert('Informe a empresa e aceite os termos.')
            if (
              !v.name ||
              !(v.phone || v.email) ||
              !(v.passSignup?.length >= 6)
            )
              return Alert.alert(
                'Informe nome, contato e senha de pelo menos 6 caracteres.',
              )
            return authenticate(true)
          })}
        </>
      )
      break
    case 13:
      heading = 'Termos e privacidade'
      body = (
        <>
          {title('Seus dados são seus')}
          {note(
            'Seus dados de contato, fotos e registros da empresa ficam no celular e, para contas conectadas, também no servidor. Cadastre apenas dados que você tem autorização para usar. Você pode editar seus dados ou excluir a conta no perfil.',
          )}
          {btn('Entendi', back)}
        </>
      )
      break
    case 14:
    case 15:
    case 16:
      heading = ['Quem é você?', 'O que você produz?', 'Onde você produz?'][
        p - 14
      ]
      body = (
        <>
          {steps(p - 13, 3)}
          {p === 14 ? (
            choices('Escolha uma opção', 'role', [
              'Artesã',
              'Agricultora familiar',
              'Assentada',
              'Pescadora',
              'Extrativista',
              'Ribeirinha',
              'Quilombola',
              'Outra',
            ])
          ) : p === 15 ? (
            choices('Marque uma ou mais opções', 'makes', categories, true)
          ) : (
            <>
              {field('Nome do seu negócio ou grupo', 'business')}
              {field('Cidade', 'city')}
              {field('UF (duas letras)', 'state')}
            </>
          )}
          {btn('Continuar', () => {
            if (p === 16) {
              if (!v.business?.trim()) return Alert.alert('Informe sua empresa.')
              return editProfile({ business_name: v.business.trim(), city: v.city,
                state: v.state?.toUpperCase(), kind: v.role, produces: v.makes }, () => root(17))
            }
            go(p + 1)
          })}
          {link('Pular', () => root(17))}
        </>
      )
      break
    case 17:
      body = success(
        'Tudo pronto, ' + profile.name.split(' ')[0] + '!',
        <>
          {btn('Ir para o início', () => root(18))}
          {btn(
            'Cadastrar meu 1º produto',
            () => {
              root(18)
              newProduct()
            },
            true,
          )}
        </>,
      )
      break
    case 18: {
      const today = sales.filter((x) => x.day === date).flatMap((x) => x.cart)
      body = (
        <>
          <Tap
            on={() => go(76)}
            style={[
              s.row,
              {
                backgroundColor: purple,
                marginHorizontal: -20,
                marginTop: -18,
                padding: 24,
                paddingVertical: 32,
                borderBottomLeftRadius: 22,
                borderBottomRightRadius: 22,
                marginBottom: 8,
              },
            ]}
          >
            <View style={[flex, { gap: 6 }]}>
              <T b size={26} c="white">
                Olá, {profile.name.split(' ')[0]}!
              </T>
              <T c="white">Que bom te ver por aqui 👋</T>
            </View>
            <Mark size={51} color="#E09256" />
          </Tap>
          {metrics([
            ['Vendas de hoje', money(total(today)), green, () => go(41)],
            ['Pedidos', String(sales.length), purple, () => go(41)],
            ['Produtos em falta', String(low.length), red, () => go(19)],
            [
              'Lucro bruto de hoje',
              money(
                today.reduce((a, x) => a + (x.price - x.cost) * x.count, 0),
              ),
              green,
              () => go(67),
            ],
          ])}
          <View style={{ flex: 1, minHeight: 35 }} />
          {btn('Nova venda', newSale, false, purple, 'plus')}
          <View style={{ flex: 0.55 }} />
        </>
      )
      break
    }
    case 19:
      heading = 'Produtos em falta'
      body = (
        <>
          {note('Itens abaixo do estoque mínimo.')}
          {productRows(low, true)}
          {btn('Ver estoque', () => go(29))}
        </>
      )
      break
    case 20:
      heading = 'Produtos'
      add = newProduct
      body = (
        <>
          <View style={s.row}>
            {find('Buscar produto')}
            <Circle name="plus" bg={purple} c="white" on={add} />
          </View>
          {productRows(products).length
            ? productRows(products)
            : box(
                note('Nenhum produto encontrado.'),
                btn('Cadastrar produto', add),
              )}
        </>
      )
      break
    case 22:
    case 35: {
      const x = current
      heading = x.raw ? 'Matéria-prima' : 'Detalhes do produto'
      body = (
        <>
          <View style={s.center}>
            <Thumb item={x} size={175} />
          </View>
          {title(x.name)}
          {box(
            pair(x.raw ? 'Custo' : 'Preço', money(x.price), green),
            pair('Estoque', x.qty + ' ' + x.unit),
            pair('Mínimo', x.min + ' ' + x.unit),
            !x.raw && pair('Lucro por unidade', money(x.price - x.cost), green),
          )}
          {btn('Movimentar estoque', () =>
            go(31, { movement: 'Entrada', count: 1, reason: '', day: date }),
          )}
          {btn(
            'Editar',
            () =>
              go(27, {
                itemName: x.name,
                price: x.price,
                cost: x.cost,
                qty: x.qty,
                min: x.min,
                category: x.category,
                unit: x.unit,
                itemPhoto: x.photo,
                vendor: x.supplier,
              }),
            true,
          )}
          {link('Histórico de movimentos', () => go(33))}
          {link(
            'Excluir',
            () =>
              confirm(
                'Excluir ' + x.name + '?',
                'As vendas anteriores continuam no histórico.',
                () => {
                  update(items.filter((a) => a !== x))
                  root(x.raw ? 30 : 20)
                },
                'Excluir',
              ),
            red,
          )}
        </>
      )
      break
    }
    case 23:
    case 24:
    case 25:
    case 27:
    case 34: {
      const edit = p === 27,
        raw = p === 34 || (edit && current.raw)
      heading = edit
        ? 'Editar item'
        : raw
          ? 'Nova matéria-prima'
          : 'Novo produto'
      const save = () => {
        if (items.some(a => a !== (edit ? current : null) &&
          a.name.toLowerCase() === v.itemName?.trim().toLowerCase()))
          return Alert.alert('Já existe um item com esse nome.')
        if (!v.itemName?.trim() || (!raw && num(v.price) <= 0) || [v.price, v.cost, v.qty, v.min].some(value =>
          value && !/^\d+([.,]\d{1,2})?$/.test(String(value))))
          return Alert.alert('Confira o nome, o preço e a quantidade.')
        const x = {
          id: edit ? current.id : Date.now(),
          name: v.itemName.trim(),
          price: num(v.price),
          cost: num(v.cost),
          qty: num(v.qty),
          min: num(v.min),
          photo: v.itemPhoto,
          unit: v.unit,
          category: v.category,
          raw,
          supplier: v.vendor,
        }
        update(edit ? items.map((a) => (a === current ? x : a)) : [x, ...items])
        root(raw ? 30 : 20, { id: x.id })
        if (!raw) go(26)
      }
      body = (
        <>
          {!edit && !raw && steps(p - 22, 3)}
          {p !== 24 && p !== 25 && (
            <>
              {photo('itemPhoto', v.itemPhoto)}
              {field(
                raw ? 'O que é?' : 'Nome do produto',
                'itemName',
                'Digite o nome',
              )}
              {!raw && select('Tipo de produto', 'category', categories)}
              {select('Unidade de medida', 'unit', units)}
            </>
          )}
          {p !== 23 && p !== 25 && (
            <>
              {amount(raw ? 'Custo por unidade' : 'Preço de venda', 'price')}
              {raw ? (
                select(
                  'Onde comprou?',
                  'vendor',
                  people.filter((a) => a.supplier).map((a) => a.name),
                )
              ) : (
                <>
                  {amount('Custo para produzir', 'cost')}
                  {box(
                    pair(
                      'Lucro por unidade',
                      money(num(v.price) - num(v.cost)),
                      green,
                    ),
                  )}
                </>
              )}
            </>
          )}
          {p !== 23 && p !== 24 && (
            <>
              {field('Quantidade atual', 'qty', '0', 'decimal-pad')}
              {field('Estoque mínimo', 'min', '0', 'decimal-pad')}
              {p === 25 &&
                box(
                  pair('Produto', v.itemName),
                  pair('Preço', money(num(v.price))),
                )}
            </>
          )}
          {p === 23 || p === 24
            ? btn('Continuar', () =>
                (p === 23 ? v.itemName?.trim() : num(v.price) > 0)
                  ? go(p + 1)
                  : Alert.alert('Preencha os dados para continuar.'),
              )
            : btn('Salvar', save)}
        </>
      )
      break
    }
    case 26:
      body = success(
        'Produto salvo!',
        <>
          {box(pair(current.name, money(current.price)))}
          {btn('Ver produtos', () => root(20))}
          {btn('Cadastrar outro', newProduct, true)}
        </>,
      )
      break
    case 29:
    case 30: {
      heading = 'Meu estoque'
      add =
        p === 29
          ? newProduct
          : () =>
              go(34, {
                itemName: '',
                itemPhoto: null,
                unit: 'un',
                price: '',
                qty: '',
                min: '',
                vendor: '', cost: '', category: '',
              })
      body = (
        <>
          <View style={s.row}>
            {[29, 30].map((n) => (
              <View key={n} style={flex}>
                {btn(
                  n === 29 ? 'Produtos' : 'Matéria-prima',
                  () => nav([...stack.slice(0, -1), n]),
                  n !== p,
                )}
              </View>
            ))}
          </View>
          <View style={s.row}>
            {find(p === 29 ? 'Buscar produto' : 'Buscar material')}
            <Circle name="plus" on={add} bg={purple} c="white" />
          </View>
          {productRows(p === 29 ? products : materials, true)}
          {link('Histórico de movimentos', () => go(33))}
        </>
      )
      break
    }
    case 31: {
      heading = 'Movimentar estoque'
      const plus = v.movement === 'Entrada',
        diff = v.count * (plus ? 1 : -1)
      body = (
        <>
          {choices('', 'movement', ['Entrada', 'Saída'])}
          {row(current.name, 'package', () =>
            choose(
              'Qual item?',
              items.map((a) => a.name),
              (a) => patch({ id: items.find((x) => x.name === a).id }),
              true,
            ),
          )}
          {counter()}
          {choices(
            'Motivo',
            'reason',
            plus
              ? ['Produzi', 'Comprei', 'Ganhei', 'Ajuste']
              : ['Venda', 'Perda', 'Uso', 'Ajuste'],
          )}
          {field('Data', 'day')}
          {btn('Salvar', () => {
            if (!parseDate(v.day)) return Alert.alert('Informe a data no formato DD/MM/AAAA.')
            if (current.qty + diff < 0)
              return Alert.alert('Estoque insuficiente.')
            update(
              items.map((x) =>
                x === current ? { ...x, qty: x.qty + diff } : x,
              ),
            )
            record([
              v.movement +
                ' • ' +
                v.count +
                ' ' +
                current.unit +
                ' • ' +
                current.name,
              ...history,
            ])
            back()
          })}
        </>
      )
      break
    }
    case 33:
      heading = 'Histórico do estoque'
      body = history.map((a, i) => (
        <View key={i} style={s.card}>
          <T>{a}</T>
        </View>
      ))
      break
    case 36:
      heading = 'Minha produção'
      add = () => go(37, { made: '', count: 1, used: [], day: date })
      body = (
        <>
          {btn('Registrar produção', add, false, purple, 'plus')}
          {title('Registros recentes')}
          {production.map(({ summary: a }, i) => (
            <View key={i} style={s.card}>
              <T>{a}</T>
            </View>
          ))}
        </>
      )
      break
    case 37:
    case 38:
    case 39: {
      heading = 'Registrar produção'
      const used = materials.filter((x) => v.used.includes(x.name)),
        materialKey = (x) => 'material' + x.id
      body = (
        <>
          {steps(p - 36, 3)}
          {p === 37 ? (
            <>
              {select(
                'O que você produziu?',
                'made',
                products.map((x) => x.name),
              )}
              {counter()}
              {field('Quando?', 'day')}
            </>
          ) : p === 38 ? (
            <>
              {choices(
                'O que você usou?',
                'used',
                materials.map((x) => x.name),
                true,
              )}
              {used.map((x) => (
                <View key={x.id}>{counter(materialKey(x), x.name)}</View>
              ))}
              {link('Não usei nada', () => go(39, { used: [] }))}
            </>
          ) : (
            box(
              pair('Produto', v.made),
              pair('Quantidade', v.count),
              pair('Data', v.day),
              ...used.map((x) => pair(x.name, v[materialKey(x)] || 1)),
            )
          )}
          {btn(p === 39 ? 'Confirmar produção' : 'Continuar', () => {
            if (!parseDate(v.day)) return Alert.alert('Confira a data.')
            if (!v.made) return Alert.alert('Selecione um produto.')
            if (p < 39) return go(p + 1)
            if (used.some((x) => x.qty < (v[materialKey(x)] || 1)))
              return Alert.alert('Material insuficiente.')
            update(
              items.map((x) => ({
                ...x,
                qty:
                  x.qty +
                  (used.includes(x)
                    ? -(v[materialKey(x)] || 1)
                    : !x.raw && x.name === v.made
                      ? v.count
                      : 0),
              })),
            )
            const summary = v.made + ' • ' + v.count + ' • ' + v.day
            produce([{ summary, day: v.day }, ...production])
            record(['Produção • ' + summary, ...history])
            root(40)
          })}
        </>
      )
      break
    }
    case 40:
      body = success(
        'Produção registrada!',
        <>
          {btn('Ver produção', () => root(36))}
          {btn('Ver estoque', () => root(29), true)}
        </>,
      )
      break
    case 41:
      heading = 'Vendas'
      add = newSale
      body = (
        <>
          {choices('', 'filter', ['Hoje', 'Semana', 'Mês', 'Todas'])}
          {btn('Nova venda', add, false, purple, 'plus')}
          {sales
            .filter((x) => inPeriod(x.day, v.filter || 'Todas'))
            .map((x, i) => (
              <Tap key={i} on={() => go(42, { sale: x })} style={s.card}>
                {pair(x.client, money(total(x.cart)), green)}
                {note(x.day + ' • ' + x.payment)}
              </Tap>
            ))}
        </>
      )
      break
    case 42:
    case 44:
    case 53: {
      const value = money(total(sale.cart)),
        summary = sale.cart.map(
          (x) => x.count + ' × ' + x.name + '   ' + money(x.price * x.count),
        )
      const share = () =>
        Share.share({
          message: [
            profile.business,
            sale.client,
            ...summary,
            'Total: ' + value,
            sale.payment,
          ].join('\n'),
        })
      const buttons = (
        <>

          {btn('Compartilhar', share, true, ink, 'share-2')}
        </>
      )
      if (p === 53) {
        body = success(
          'Venda realizada\ncom sucesso!',
          <>
            <Tap style={s.card} on={() => go(44)}>
              <T>Total</T>
              {title(value)}
            </Tap>
            {buttons}
            {btn(
              'Nova venda',
              () => {
                root(41)
                newSale()
              },
              true,
              ink,
            )}
            {link('Ir para o início', () => root(18))}
          </>,
        )
        break
      }
      heading = p === 44 ? 'Comprovante' : 'Venda'
      body = (
        <>
          {p === 44 && <Brand />}
          {title(p === 44 ? profile.business : sale.client)}
          {box(
            pair('Cliente', sale.client),
            pair('Data', sale.day),
            ...summary.map((a) => <T key={a}>{a}</T>),
            pair('Total', value, green),
            pair('Pagamento', sale.payment),
            !!sale.due && pair('Vencimento', sale.due),
          )}
          {p === 44 ? (
            buttons
          ) : (
            <>
              {btn('Ver comprovante', () => go(44))}
              {btn('Compartilhar', share, true)}
              {link(
                'Cancelar venda',
                () =>
                  confirm(
                    'Cancelar venda?',
                    'Os produtos voltarão ao estoque.',
                    () => {
                      update(
                        items.map((x) => ({
                          ...x,
                          qty:
                            x.qty +
                            (sale.cart.find((y) => y.id === x.id)?.count || 0),
                        })),
                      )
                      record(['Cancelamento • ' + sale.client, ...history])
                      saveSales(sales.filter((x) => x !== sale))
                      back()
                    },
                    'Cancelar venda',
                  ),
                red,
              )}
            </>
          )}
        </>
      )
      break
    }
    case 46:
    case 48:
    case 50:
    case 52: {
      heading = 'Nova Venda'
      const cart = v.cart,
        product = products.find((x) => x.name === v.product)
      const addItem = () => {
        if (!product) return Alert.alert('Selecione o produto.')
        const count =
          v.count + (cart.find((x) => x.id === product.id)?.count || 0)
        if (count > product.qty)
          return Alert.alert(
            'Estoque disponível: ' + product.qty + ' ' + product.unit,
          )
        const next = [
          ...cart.filter((x) => x.id !== product.id),
          { ...product, count },
        ]
        patch({ cart: next, count: 1, product: '' })
        return next
      }
      const next = () => {
        if (p === 46) return go(48, { client: v.client || 'Venda avulsa' })
        if (p === 48) {
          const list = product ? addItem() : cart
          if (list?.length) return go(50, { cart: list })
          if (!product) Alert.alert('Adicione um produto.')
          return
        }
        if (p === 50)
          return v.payment && (v.payment !== 'Fiado' || parseDate(v.due))
            ? go(52)
            : Alert.alert('Confira o pagamento.')
        const x = {
          cart: cart.map(({ photo, ...line }) => line),
          client: v.client,
          payment: v.payment,
          day: date,
          id: Date.now(),
          due: v.payment === 'Fiado' ? v.due : null,
        }
        saveSales([x, ...sales])
        update(
          items.map((a) => ({
            ...a,
            qty: a.qty - (cart.find((b) => a.id === b.id)?.count || 0),
          })),
        )
        record(['Venda • ' + x.client + ' • ' + money(total(cart)), ...history])
        root(53, { sale: x })
      }
      body = (
        <>
          {steps((p - 46) / 2 + 1, 5)}
          {p === 46 && (
            <>
              {select(
                'Cliente',
                'client',
                [
                  'Venda avulsa',
                  ...people.filter((x) => !x.supplier).map((x) => x.name),
                ],
                'user',
                'Selecione o cliente',
              )}
              {link('Cliente sem cadastro', () =>
                patch({ client: 'Venda avulsa' }),
              )}
              {link('Cadastrar novo cliente', () =>
                go(56, { contact: '', tel: '', town: '', obs: '' }),
              )}
            </>
          )}
          {p === 48 && (
            <>
              {select(
                'Produto',
                'product',
                products.map((x) => x.name),
                'package',
                'Selecione o produto',
              )}
              {counter()}
              {btn('Adicionar à venda', addItem, true, purple, 'plus')}
            </>
          )}
          {p === 50 && (
            <>
              {choices('Forma de pagamento', 'payment', payments)}
              {v.payment === 'Fiado' &&
                field('Quando vai receber?', 'due', 'DD/MM/AAAA')}
            </>
          )}
          {p === 52 &&
            box(
              pair('Cliente', v.client),
              pair('Pagamento', v.payment),
              v.payment === 'Fiado' && pair('Vencimento', v.due),
            )}
          {p !== 46 &&
            cart.length > 0 &&
            box(
              ...cart.map((x) => (
                <View key={x.id} style={s.row}>
                  <View style={flex}>
                    {pair(x.count + ' × ' + x.name, money(x.price * x.count))}
                  </View>
                  {p === 48 && (
                    <Circle
                      name="x"
                      on={() => patch({ cart: cart.filter((a) => a !== x) })}
                    />
                  )}
                </View>
              )),
              pair('Total', money(total(cart)), green),
            )}
          <View style={flex} />
          {btn(p === 52 ? 'Confirmar venda' : 'Continuar', next)}
        </>
      )
      break
    }
  }
  return { heading, add, body }
}
