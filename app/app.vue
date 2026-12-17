<script setup lang="ts">
import { useTheme } from 'vuetify/framework';

const theme = useTheme();

useHead({
  title: 'Hegel Music Systems',
});

const dark = computed(() => theme.name.value === 'dark');

watch(theme.name, (value) => {
  localStorage.setItem('theme', value);
});

onBeforeMount(() => {
  const value = localStorage.getItem('theme');

  if (!value) {
    return;
  }

  theme.change(value);
});

const pending = ref<boolean>(false);
const power = ref<boolean>(false);
const mute = ref<boolean>(false);
const volume = ref<number>(20);
const input = ref<number>(4);
const snackbar = ref<boolean>(false);

const inputs = [
  { title: 'Balanced', value: 1 },
  { title: 'Analogue 1', value: 2 },
  { title: 'Analogue 2', value: 3 },
  { title: 'Coaxial', value: 4 },
  { title: 'Optical 1', value: 5 },
  { title: 'Optical 2', value: 6 },
  { title: 'Optical 3', value: 7 },
  { title: 'USB', value: 8 },
  { title: 'Network', value: 9 },
];

const updateState = async (...commands: string[]) => {
  snackbar.value = false;

  if (pending.value) {
    return;
  }

  try {
    pending.value = true;

    const response = await $fetch<{
      p?: number;
      m?: number;
      v?: number;
      i?: number;
      r?: number | '~';
    }>('/api/device', {
      method: 'POST',
      body: {
        commands,
      },
    });

    if (response?.p !== undefined) {
      power.value = response.p === 1;
    }

    if (response?.m !== undefined) {
      mute.value = response.m === 1;
    }

    if (response?.v !== undefined) {
      volume.value = response.v;
    }

    if (response?.i !== undefined) {
      input.value = response.i;
    }
  } catch (error) {
    console.error(error);

    snackbar.value = true;
  } finally {
    pending.value = false;
  }
};

const visibilityChange = async () => {
  if (document.visibilityState !== 'visible') {
    return;
  }

  await updateState('p.?', 'm.?', 'v.?', 'i.?');
};

onMounted(() => {
  document.addEventListener('visibilitychange', visibilityChange);

  visibilityChange();
});

onUnmounted(() => {
  document.removeEventListener('visibilitychange', visibilityChange);
});

const powerOn = async () => {
  if (power.value) {
    return;
  }

  await updateState('p.1', 'm.?', 'v.?', 'i.?');
};

const powerOff = async () => {
  if (!power.value) {
    return;
  }

  await updateState('p.0');
};

const volumeMute = async () => {
  if (volume.value === 0) {
    return;
  }

  await updateState('m.t');
};

const volumeDown = async () => {
  if (volume.value === 0) {
    return;
  }

  await updateState('v.d', 'm.?');
};

const volumeUp = async () => {
  if (volume.value === 100) {
    return;
  }

  await updateState('v.u', 'm.?');
};

const switchInput = async (value: number) => {
  if (input.value === value) {
    return;
  }

  await updateState(`i.${value}`);
};
</script>

<template>
  <v-app>
    <v-app-bar>
      <v-img
        src="/logo.svg"
        alt="Hegel Music Systems"
        height="48"
        class="ml-12"
      />
      <template #append>
        <v-btn
          icon
          variant="text"
          @click="theme.toggle()"
        >
          <v-icon
            :color="dark ? 'orange-accent-3' : undefined"
            :icon="dark ? 'mdi-white-balance-sunny' : 'mdi-weather-night'"
          />
        </v-btn>
      </template>
    </v-app-bar>
    <v-main>
      <v-container>
        <v-row>
          <v-col cols="6">
            <v-btn
              :variant="power ? 'flat' : 'tonal'"
              :color="power ? 'primary' : undefined"
              block
              size="large"
              text="On"
              @click="powerOn"
            />
          </v-col>
          <v-col cols="6">
            <v-btn
              :variant="!power ? 'flat' : 'tonal'"
              :color="!power ? 'primary' : undefined"
              block
              size="large"
              text="Off"
              @click="powerOff"
            />
          </v-col>
          <v-col
            cols="12"
            :class="[ 'text-center text-headline-large', { 'text-disabled': !power || mute } ]"
          >
            {{ power ? volume : 0 }}
          </v-col>
          <v-col cols="4">
            <v-btn
              :disabled="!power"
              :variant="power && (mute || volume === 0) ? 'flat' : 'tonal'"
              :color="power && (mute || volume === 0) ? 'primary' : undefined"
              block
              size="large"
              @click="volumeMute"
            >
              <v-icon icon="mdi-volume-off" />
            </v-btn>
          </v-col>
          <v-col cols="4">
            <v-btn
              :disabled="!power || !volume"
              block
              size="large"
              variant="tonal"
              @click="volumeDown"
            >
              <v-icon icon="mdi-volume-medium" />
            </v-btn>
          </v-col>
          <v-col cols="4">
            <v-btn
              :disabled="!power || volume === 100"
              block
              size="large"
              variant="tonal"
              @click="volumeUp"
            >
              <v-icon icon="mdi-volume-high" />
            </v-btn>
          </v-col>
          <v-divider />
          <v-col
            v-for="item of inputs"
            :key="item.title"
            cols="6"
            sm="4"
          >
            <v-btn
              :text="item.title"
              :disabled="!power"
              :variant="power && input === item.value ? 'flat' : 'tonal'"
              :color="power && input === item.value ? 'primary' : undefined"
              block
              size="large"
              @click="switchInput(item.value)"
            />
          </v-col>
        </v-row>
        <v-overlay
          :model-value="pending"
          class="align-center justify-center"
        >
          <v-progress-circular indeterminate />
        </v-overlay>
      </v-container>
    </v-main>
    <v-footer app>
      Copyright &copy;
      <nuxt-time
        :datetime="Date.now()"
        year="numeric"
        class="ml-1"
      />
    </v-footer>
    <v-snackbar
      v-model="snackbar"
      timeout="10000"
      timer="bottom"
      timer-color="error"
      color="error"
      variant="tonal"
    >
      An error occurred
    </v-snackbar>
  </v-app>
</template>

<style lang="scss">
html {
  font-family: Roboto, sans-serif;
}

.v-theme--dark .v-img img {
  filter: invert(1);
}
</style>
