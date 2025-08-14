import cv2
import mediapipe as mp
import ctypes
import time  # <-- import time to track timestamps

# get screen size
screen_width = ctypes.windll.user32.GetSystemMetrics(0)
screen_height = ctypes.windll.user32.GetSystemMetrics(1)

def move_mouse_abs(x, y):
    # x and y must be in range 0–65535
    abs_x = int(x * 65535 / screen_width)
    abs_y = int(y * 65535 / screen_height)
    
    ctypes.windll.user32.mouse_event(0x8000 | 0x0001, abs_x, abs_y, 0, 0)

def click():
    ctypes.windll.user32.mouse_event(0x0002, 0, 0, 0, 0)  # left down
    ctypes.windll.user32.mouse_event(0x0004, 0, 0, 0, 0)  # left up

# set desired output resolution
TARGET_WIDTH = 1920
TARGET_HEIGHT = 1080

# initialize mediapipe hands
mp_hands = mp.solutions.hands
hands = mp_hands.Hands(static_image_mode=False,
                       max_num_hands=2,
                       min_detection_confidence=0.5,
                       min_tracking_confidence=0.5)
mp_drawing = mp.solutions.drawing_utils

cap = cv2.VideoCapture(0)

def is_fist(landmarks):
    # indices for fingertips and pip joints
    finger_tips = [8, 12, 16, 20]     # index, middle, ring, pinky tips
    finger_bases = [6, 10, 14, 18]    # their second joints

    curled_fingers = 0
    for tip_idx, base_idx in zip(finger_tips, finger_bases):
        tip = landmarks[tip_idx]
        base = landmarks[base_idx]

        # if fingertip is below base joint (in y), it's curled
        if tip.y > base.y:
            curled_fingers += 1

    return curled_fingers >= 4

last_click_time = 0  # track last click time in milliseconds

while cap.isOpened():
    success, frame = cap.read()
    if not success:
        break

    frame = cv2.flip(frame, 1)
    h, w, _ = frame.shape  # original camera resolution

    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    results = hands.process(rgb)
    if results.multi_hand_landmarks:
        for hand_idx, hand_landmarks in enumerate(results.multi_hand_landmarks):
            lm = hand_landmarks.landmark
            
            if is_fist(lm):
                current_time = time.time() * 1000  # current time in ms
                if current_time - last_click_time > 200:
                    print(f"Hand {hand_idx + 1} is making a FIST - clicking")
                    click()
                    last_click_time = current_time
                else:
                    print(f"Hand {hand_idx + 1} is making a FIST - click debounce active")
            else:
                print(f"Hand {hand_idx + 1} is OPEN")

    if results.multi_hand_landmarks:
        for hand_idx, hand_landmarks in enumerate(results.multi_hand_landmarks):
            # calculate average x and y in camera pixels
            xs = [lm.x * w for lm in hand_landmarks.landmark]
            ys = [lm.y * h for lm in hand_landmarks.landmark]
            avg_x = sum(xs) / len(xs)
            avg_y = sum(ys) / len(ys)

            # scale to target resolution
            scaled_x = int(avg_x * TARGET_WIDTH / w)
            scaled_y = int(avg_y * TARGET_HEIGHT / h)
            move_mouse_abs(scaled_x, scaled_y)
            print(f"Hand {hand_idx + 1} mapped to {TARGET_WIDTH}x{TARGET_HEIGHT}: ({scaled_x}, {scaled_y})")

    # optional: draw landmarks
    if results.multi_hand_landmarks:
        for hand_landmarks in results.multi_hand_landmarks:
            mp_drawing.draw_landmarks(frame, hand_landmarks, mp_hands.HAND_CONNECTIONS)

    cv2.imshow("Hand Tracker", frame)
    if cv2.waitKey(1) & 0xFF == 27:
        break

cap.release()
cv2.destroyAllWindows()
