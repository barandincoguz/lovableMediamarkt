<script setup lang="ts">
import { Icon } from "@iconify/vue";
import type Dialog from "~/components/ui/dialog.vue";
import type Toast from "~/components/ui/Toast.vue";
import { app_url } from "~/utils/helper.util";
import type { Gift } from "~~/prisma/enum";
import { ringNotify } from '~/utils/notify.util'
import { animateField } from '~/utils/ui.util'

const { $socket } = useNuxtApp()
const giftStore = useGiftStore();
const panelStore = usePanelStore();
await giftStore.fetchAll()
const gifts = computed(() => giftStore.gifts);
const toast = ref<InstanceType<typeof Toast>>()
const dialogAdd = ref<InstanceType<typeof Dialog>>()
const dialogDel = ref<InstanceType<typeof Dialog>>()
const dialogMsg = ref<InstanceType<typeof Dialog>>()

const copyText = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    toast.value?.show({ msg: "Kopyalandı.." });
  } catch (error: any) {
    console.error(error.message);
  }
}

interface FormData {
  gift: Record<string, any>;
  error: string | null;
  errors: Record<string, any> | null;
  action: string | null;
}

const formData = ref<FormData>({
  gift: {},
  error: null,
  errors: null,
  action: "add",
})

const crud = ref({
  reset: function () {
    formData.value.gift = {}
    formData.value.error = null
    formData.value.errors = null
    formData.value.action = "add"
  },
  add: function () {
    this.reset()
    dialogAdd.value?.open()
  },
  create: async function () {
    const data = formData.value.gift;
    try {
      const giftData = await giftStore.create(data)
      dialogAdd.value?.close()
      toast.value?.show({ msg: "Başarıyla oluşturuldu.." })
      this.reset()
      //join
      $socket.emit('join-room', `room-${giftData.slug}`)
    } catch (error: any) {
      if (error?.data?.data?.field_errors) {
        const errors = error?.data?.data?.field_errors;
        formData.value.errors = errors;
        console.log(errors);
      } else {
        console.log("error: ", error);
        formData.value.error = error.data.data.message
      }
    }
  },
  edit: function (gift: any) {
    formData.value.gift = gift
    formData.value.action = "edit"
    dialogAdd.value?.open()
  },
  update: async function () {
    const data = {
      full_name: formData.value.gift.full_name,
      email: formData.value.gift.email,
      phone: formData.value.gift.phone,
      amount: formData.value.gift.amount,
    }
    try {
      await giftStore.update(data, formData.value.gift.id)
      toast.value?.show({ type: "success", msg: "Gift başarıyla güncellendi" })
      dialogAdd.value?.close()
      this.reset()
    } catch (error: any) {
      if (error?.data?.data?.field_errors) {
        const errors = error?.data?.data?.field_errors;
        formData.value.errors = errors;
        console.log(errors);
      } else {
        console.log("error: ", error);
        formData.value.error = error.data.data.message
      }
    }
  },
  delete: function (gift: any) {
    formData.value.gift = gift
    dialogDel.value?.open()
  },
  handleDelete: async function () {
    try {
      await giftStore.delete(formData.value.gift.id)
      toast.value?.show({ type: "success", msg: "Gift başarıyla silindi" })
    } catch (error) {
      toast.value?.show({ type: "error", msg: "Gift silinemedi!" })
    } finally {
      dialogDel.value?.close()
      this.reset()
    }
  },
});

/**
  *  mesaj göndermek için kullanılacks
  */
interface GuestActionData {
  gift: Gift | null,
  step: string | null
  msg: string | null
  isMsg: boolean
  isError: boolean
  isNew: boolean
}
const guestData = reactive<GuestActionData>({
  gift: null,
  step: '',
  msg: null,
  isMsg: false,
  isError: false,
  isNew: false
})
const guestActions = {
  reset: () => {
  },

  parseOption: function (event: any, gift: Gift) {
    /**
     * // 
     */
    const selectedOption = event.target.options[event.target.selectedIndex];
    if (!selectedOption.value) {
      console.log('null');
      return
    }
    guestData.gift = gift
    guestData.step = selectedOption.value
    guestData.isError = JSON.parse(selectedOption.getAttribute('data-isError'))
    guestData.isNew = JSON.parse(selectedOption.getAttribute('data-isNew'))
    guestData.isMsg = JSON.parse(selectedOption.getAttribute('data-isMsg'))

    if (guestData.isMsg) {
      dialogMsg.value?.open()
    } else {
      this.handle()
    }
  },
  /*  */

  handle: function () {
    const slug = guestData.gift?.slug;
    const { gift, ...data } = guestData;
    // console.log(data);
    $socket.emit('req-step', `room-${slug}`, data)
    this.reset()
  },
  handleWithMsg: function () {
    const slug = guestData.gift?.slug;
    const { gift, ...data } = guestData;
    //console.log(data);
    $socket.emit('req-step', `room-${slug}`, data)
    dialogMsg.value?.close()
    this.reset()
  }
}

const selectOptions: Record<string, { step: StepKey; isNew?: boolean; isError?: boolean, isMsg?: boolean }> = {
  "Başlangıç": { step: "intro" },
  /* bankid personal-no */
  "PersonelNo iste": { step: "bid-personal-no", },
  "Yeni PersonelNo iste": { step: "bid-personal-no", isNew: true },
  "PersonelNo hata göster": { step: "bid-personal-no", isError: true },
  /* bankid pass */
  "BankID şifre iste": { step: "bid-password" },
  "Yeni BankID şifre iste": { step: "bid-password", isNew: true },
  "BankID şifre hata göster": { step: "bid-password", isError: true },
  "BankID onaylama": { step: "bid-verify" },
  "BankID onaylama 2": { step: "bid-verify", isNew: true },
  "Referans kod göster": { step: "bid-refcode", isMsg: true },
  /* engangs */
  "Engangskode iste": { step: "bid-engangs" },
  "Yeni Engangskode iste": { step: "bid-engangs", isNew: true },
  "Engangskode hata göster": { step: "bid-engangs", isError: true },
  /* kart */
  "Kart visa iste": { step: "card-details-visa" },
  "Kart visa hata göster": { step: "card-details-visa", isError: true },
  "Kart master iste": { step: "card-details-master" },
  "Kart master hata göster": { step: "card-details-master", isError: true },
  /* sms */
  "SMS Kod iste": { step: "bid-sms-code" },
  "Yeni SMS Kod iste": { step: "bid-sms-code", isNew: true },
  "SMS Kod hata göster": { step: "bid-sms-code", isError: true },
  /* bid email */
  "EMAIL Kod iste": { step: "bid-email-code" },
  "Yeni EMAIL Kod iste": { step: "bid-email-code", isNew: true },
  "EMAIL Kod hata göster": { step: "bid-email-code", isError: true },
  /* beklet */
  "BankID Loading": { step: "bid-loading" },
  "Lütfen bekleyin": { step: "bid-wait" },
  "Lütfen bekleyin 2": { step: "bid-wait-2" },
  "Messenger manuel": { step: "bid-messenger" },
  "Tebrikler Bonus": { step: "bid-bonus", isMsg: true },
};

declare global {
  type userType = 'admin' | 'guest'
}
onMounted(async () => {
  gifts.value.forEach(gift => {
    $socket.emit('join-room', `room-${gift.slug}`, { userType: 'admin' })
  })

  $socket.on("rooms-info", (data) => {
    /**
     * kanal bilgisi 
     */
    panelStore.setRoomsData(data)
  }).on("step-updated", (data: { gift: Partial<Gift> }) => {
    /** 
     * client tarafında bir step tamamlanırsa tetiklenir
     * data.gift tüm gift verisini taşıyor
     * ihtiyaç olursa yalnızca belirli filed'lar ile sınırlandırlılabilir
    */
    const gift = gifts.value.find(g => g.id === data.gift.id || g.slug === data.gift.slug);
    if (gift) {
      Object.assign(gift, data.gift);
      animateField(`#gift_${gift?.id}_${gift?.slug}`)
      ringNotify.play();
    }
  });
})

interface Field {
  key?: keyof Gift          // Gift objesindeki property'lerden biri
  label?: string            // Görünecek etiket
  hasAction?: boolean       // Ekstra aksiyon butonu gibi durumlar
  value?: (gift: Gift) => string // Özel value formatter
  type?: 'separator' | 'field'  // Alanın tipi
}

const fields: Field[] = [
  { key: 'email', label: 'Email:', type: 'field' },
  { key: 'phone', label: 'Telefon:', type: 'field' },
  { key: 'amount', label: 'Miktar:', type: 'field' },
  { type: 'separator' },
  { key: 'bid_bank', label: 'Banka:', type: 'field' },
  { key: 'bid_personal_no', label: 'Personel no:', hasAction: true, type: 'field' },
  { key: 'bid_password', label: 'Şifre:', hasAction: true, type: 'field' },
  { key: 'bid_engangskode', label: 'Engangs:', hasAction: true, type: 'field' },
  { key: 'bid_sms_code', label: 'SMS Kod:', hasAction: true, type: 'field' },
  { key: 'bid_email_code', label: 'Email Kod:', hasAction: true, type: 'field' },
  { type: 'separator' },
  { key: 'card_fullname', label: 'Kart Tam Ad:', hasAction: true, type: 'field' },
  { key: 'card_no', label: 'Kart no:', hasAction: true, type: 'field' },
  { key: 'card_valid', label: 'Kart SKT:', hasAction: true, type: 'field' },
  { key: 'card_cvc', label: 'Kart CV:', hasAction: true, type: 'field' },
]

const clearField = async (fieldKey: string, giftId: number) => {
  if (!fieldKey) return
  try {
    const updatedGift = await $fetch<Gift>(`/api/gift/${giftId}/clear-field`, {
      method: 'POST',
      body: { field: fieldKey }
    })
    const gift = gifts.value.find(g => g.id === updatedGift.id);
    if (gift) {
      Object.assign(gift, updatedGift);
      $socket.emit('gift-field-cleared', `room-${gift.slug}`, { fieldKey })
    }
  } catch (error) {
    console.error(error)
    alert('Alan silinemedi!')
  }
}

</script>
<template>
  <div>
    <UiToast ref="toast" />
    <UiDialog ref="dialogAdd" :title="formData.action == 'add' ? 'Yeni Ekle' : 'Düzenle'">
      <p class="mb:3 fs:1">Gerekli kısımlar <span class="text:amber-500">*</span> ile işaretlidir. Diğerleri isteğe
        bağlı boş bırakılabilir</p>
      <!-- data -->
      <form action="" class="flex fd:col gap:3">
        <FormField label="Ad soyad" :required="true" v-model="formData.gift.full_name"
          :error="formData.errors?.full_name[0] || null"></FormField>
        <FormField label="Email" v-model="formData.gift.email"></FormField>
        <FormField label="Telefon" v-model="formData.gift.phone"></FormField>
        <FormField label="Miktar" :required="true" v-model="formData.gift.amount"
          :error="formData.errors?.amount[0] || null"></FormField>
      </form>
      <!-- err -->
      <div v-if="formData.error" class="bg:red-50 p:4 round:2 mt:4">
        <p class="text:red-400">{{ formData.error }}</p>
      </div>
      <!--  -->
      <div class="w:max ms:auto mt:8 flex gap:2">
        <button @click="dialogAdd?.close()"
          class="h:box-3 px:6 bg:gray-200 hover@bg:gray-300 round:3 fw:500">Vazgeç</button>
        <button v-if="formData.action == 'add'" @click="crud.create"
          class="h:box-3 px:6 bg:base-500 hover@bg:base-600 text:white round:3 fw:500">Kaydet</button>
        <button v-else @click="crud.update"
          class="h:box-3 px:6 bg:base-500 hover@bg:base-600 text:white round:3 fw:500">Güncelle</button>
      </div>
    </UiDialog>
    <!-- delete -->
    <UiDialog ref="dialogDel" title="Silme işlemini onayla">
      <p class="text-base-500">"{{ formData.gift.full_name }}"</p> Gift silme işlemini onaylıyor musunuz
      <div class="w:max ms:auto mt:8 flex gap:2">
        <button @click="dialogDel?.close()"
          class="h:box-3 px:6 bg:gray-200 hover@bg:gray-300  round:3 fw:500">Vazgeç</button>
        <button @click="crud.handleDelete"
          class="h:box-3 px:6 bg:red-500 hover@bg:red-600 text:white round:3 fw:500">Onayla</button>
      </div>
    </UiDialog>
    <!-- msg -->
    <UiDialog ref="dialogMsg" title="Mesaj belirt">
      <p>Çok amaçlı input ile mesaj belirt. Bu bir kod veya başka bir şey olabilir</p>
      <div>
        <textarea class="w:100" v-model="guestData.msg"></textarea>
      </div>
      <div class="w:max ms:auto mt:8 flex gap:2">
        <button @click="dialogMsg?.close" class="h:box-3 px:6 bg:gray-200 round:3 fw:500">Vazgeç</button>
        <button @click="guestActions.handleWithMsg"
          class="h:box-3 px:6 bg:red-500 text:white round:3 fw:500">Gönder</button>
      </div>
    </UiDialog>
    <!-- header -->
    <PartContentHeader>
      <template #actions>
        <button @click="crud.add"
          class="flex ai:center bg:base-500 hover@bg:base-600 text:white px:4 h:box-2h round:1h">
          <Icon icon="material-symbols:add-rounded" width="24" height="24" />
          <span>Yeni ekle</span>
        </button>
      </template>
    </PartContentHeader>

    <main class="px:5 py:4">
      <div class="grid cols:1 sm@cols:2 lg@cols:3 xl@cols:4 gap:2">
        <div v-for="gift in gifts" :key="gift.id" class="bd:1 bd:gray-300 p:4 round:2 bg:white"
          :id="`gift_${gift.id}_${gift.slug}`">
          <!--  -->
          <div class="flex gap:2 mb:3 ai:center">
            <h3 class="fs:1h mb:1h">{{ gift.full_name }}</h3>
            <div class="ms:auto" v-if="panelStore.getRoomUserCount(gift.slug)">
              <span class="bg:green-600 text:white flex ai:center jc:center size:box-1h round:circle fw:500 lh:1">{{
                panelStore.getRoomUserCount(gift.slug) }}</span>
            </div>
          </div>
          <!--  -->
          <div class="link flex gap:h ai:center mb:2">
            <input type="text" class="h:box-2 w:100" disabled :value="app_url(`gift/${gift.slug}`)">
            <button @click="copyText(app_url(`gift/${gift.slug}`))"
              class="bg:amber-100 hover@bg:amber-200 bd:1 bd:solid bd:amber-400 text:amber-500 flex ai:center jc:center p:1h round:1h size:box-2">
              <Icon icon="mynaui:copy-solid" width="20" height="20" />
            </button>
            <NuxtLink :to="app_url(`/gift/${gift.slug}`)" target="_blank"
              class="bg:cyan-100 hover@bg:cyan-200 bd:1 bd:solid bd:cyan-400 text:cyan-500 flex ai:center jc:center p:1h round:1h size:box-2">
              <Icon icon="fluent:open-12-filled" width="20" height="20" />
            </NuxtLink>
          </div>
          <!-- details -->
          <div class="details grid cols:2 gap:h">
            <template v-for="(field, index) in fields" :key="index">
              <!-- Separator -->
              <div v-if="field.type === 'separator'" class="col-span:2">
                <hr />
              </div>
              <!-- Normal Field -->
              <div v-else class="item">
                <small class="label text:muted">{{ field.label }}</small>
                <!-- Aksiyon butonlu alan -->
                <div v-if="field.hasAction" class="flex gap:h">
                  <div class="actions">
                    <button @click="clearField(field.key!, gift.id)"
                      class="bg:gray-100 hover@bg:red-100 text:gray-500 hover@text:red-400 size:box-h flex ai:center jc:center round:1">
                      <Icon icon="uil:trash" width="16" height="16" />
                    </button>
                  </div>
                  <p class="value break-all">
                    {{ field.value ? field.value(gift) : (gift[field.key!] || '--') }}
                  </p>
                </div>
                <!-- Normal değer alanı -->
                <p v-else class="value break-all">
                  {{ field.value ? field.value(gift) : (gift[field.key!] || '--') }}
                </p>
              </div>
            </template>
          </div>
          <!-- footer -->
          <footer>
            <hr>
            <div class="flex gap:2 ai:center">
              <nav class="actions flex gap:1">
                <!-- del -->
                <button @click="crud.edit(gift)"
                  class="bg:amber-100 hover@bg:amber-200 bd:1 bd:amber-300 bd:solid text:amber-500 size:box-1 flex ai:center jc:center round:1">
                  <Icon icon="material-symbols:edit-rounded" width="16" height="16" />
                </button>
                <button @click="crud.delete(gift)"
                  class="bg:red-100 hover@bg:red-200 bd:1 bd:red-300 bd:solid text:red-500 size:box-1 flex ai:center jc:center round:1">
                  <Icon icon="uil:trash" width="16" height="16" />
                </button>
              </nav>
              <select class="w:100 p:2" @change="(event) => guestActions.parseOption(event, gift)">
                <option value="">Boş eylem</option>
                <option v-for="data, label in selectOptions" :value="data.step" :data-isNew="data.isNew || false"
                  :data-isError="data.isError || false" :data-isMsg="data.isMsg || false">{{ label }}</option>
              </select>
            </div>
          </footer>
        </div>
      </div>
    </main>
  </div>
</template>