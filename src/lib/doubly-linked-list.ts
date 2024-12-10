export class Node<T> {
    value: T;
    next: Node<T> | null = null;
    prev: Node<T> | null = null;
    visited = false;

    constructor(value: T) {
        this.value = value;
    }
}

export class DoublyLinkedList<T> {
    head: Node<T> | null = null;
    tail: Node<T> | null = null;
    length = 0;

    append(value: T): void {
        const newNode = new Node(value);

        if (!this.tail) {
            this.head = this.tail = newNode;
            newNode.next = newNode;
            newNode.prev = newNode;
        } else {
            newNode.prev = this.tail;
            newNode.next = this.head;
            this.tail.next = newNode;
            if (this.head) this.head.prev = newNode;
            this.tail = newNode;
        }

        this.length++;
    }

    validateReferences(): boolean {
        if (!this.head) {
            console.log("A lista está vazia.");
            return true;
        }

        let current = this.head;
        let isValid = true;

        do {
            if (current.next === current || current.prev === current) {
                isValid = false;
            }

            if (current.next && current.next.prev !== current) {
                isValid = false;
            }

            if (current.prev && current.prev.next !== current) {
                isValid = false;
            }

            current = current.next!;
        } while (current !== this.head);

        if (isValid) {
            console.log("Todas as referências estão corretas.");
        }

        return isValid;
    }

    print(): void {
        if (!this.head) return;

        const values: T[] = [];
        let current = this.head;
        do {
            values.push(current.value);
            current = current.next!;
        } while (current !== this.head);
        console.log(values);
    }
}
