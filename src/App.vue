<template>
  <v-app :theme="themeStore.isDark ? 'wareflowDark' : 'wareflowLight'">
    <router-view v-slot="{ Component, route }">
      <transition name="page" mode="out-in">
        <component :is="Component" :key="route.path" />
      </transition>
    </router-view>
  </v-app>
</template>

<script setup>
import { useThemeStore } from '@/stores/theme'
import { useLangStore } from '@/stores/lang'
import { useTheme, useLocale } from 'vuetify'
import { useI18n } from 'vue-i18n'
import { watch, onMounted } from 'vue'

const themeStore = useThemeStore()
const langStore = useLangStore()
const vuetifyLocale = useLocale()
const { locale } = useI18n({ useScope: 'global' })

function applyLang(l) {
  locale.value = l
  vuetifyLocale.current.value = l
  document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr'
  document.documentElement.lang = l
}

watch(() => langStore.locale, applyLang)
onMounted(() => applyLang(langStore.locale))
</script>
