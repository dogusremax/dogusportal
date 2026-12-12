#!/usr/bin/env bash
# Otomatik kurgu bağımlılıkları (bulut konteyneri / Linux). Modeller GitHub'dan iner (huggingface gerekmez).
set -euo pipefail
cd "$(dirname "$0")"
pip install --break-system-packages -q sherpa-onnx numpy opencv-python-headless fonttools
mkdir -p modeller fontlar
if [ ! -d modeller/sherpa-onnx-whisper-turbo ]; then
  curl -sSL https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-turbo.tar.bz2 | tar xj -C modeller
fi
[ -f modeller/silero_vad.onnx ] || curl -sSL -o modeller/silero_vad.onnx https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/silero_vad.onnx
[ -f modeller/yunet.onnx ] || curl -sSL -o modeller/yunet.onnx https://media.githubusercontent.com/media/opencv/opencv_zoo/main/models/face_detection_yunet/face_detection_yunet_2023mar.onnx
if [ ! -f fontlar/MontserratBlack.ttf ]; then
  curl -sSL -o /tmp/Montserrat.ttf "https://raw.githubusercontent.com/google/fonts/main/ofl/montserrat/Montserrat%5Bwght%5D.ttf"
  fonttools varLib.instancer /tmp/Montserrat.ttf wght=900 -o fontlar/MontserratBlack.ttf --update-name-table >/dev/null 2>&1
fi
echo "hazır"
