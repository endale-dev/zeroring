export const hello = `BITS 64
default rel

section .data
    message db "Hello, ZeroRing!", 10
    length equ $ - message

section .text
    global _start

_start:
    mov rax, 1
    mov rdi, 1
    lea rsi, [rel message]
    mov rdx, length
    syscall

    mov rax, 60
    xor rdi, rdi
    syscall`;
